import { makeToken, sha256, type DeclineReason, type Envelope, type ReportState, type WrappedKey } from './report';
import { verifyStaffPassword } from './staff-password';

export const REPORT_TTL_MS = 24 * 3600_000;
export const STATUS_TTL_MS = 7 * REPORT_TTL_MS;
const SESSION_TTL_MS = 3600_000;

export interface StaffEntry { id: string; passHash: string; wrapped: WrappedKey }
export interface PartnerEntry { id: string; name: string; publicJwk: JsonWebKey; staff: StaffEntry[] }
export interface AccessEntry { staffId: string; ref: string; action: 'open' | 'accepted' | 'declined' | 'done'; at: number }
export type Res = { status: number; body: unknown };

interface StoredReport {
  partnerId: string;
  tokenHash: string;
  sentAt: number;
  envelope: Envelope | null;
  allowForwarding: boolean;
  state: ReportState;
  reason?: DeclineReason;
}

const bad: Res = { status: 400, body: { error: 'bad_request' } };
const missing: Res = { status: 404, body: { error: 'not_found' } };
const unauthorized: Res = { status: 401, body: { error: 'unauthorized' } };
const conflict: Res = { status: 409, body: { error: 'conflict' } };

function isHash(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(value);
}

function isCoordinate(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
}

function isEnvelope(value: unknown): value is Envelope {
  if (!value || typeof value !== 'object') return false;
  const envelope = value as Partial<Envelope>;
  const key = envelope.epk;
  return envelope.v === 1 && !!key && key.kty === 'EC' && key.crv === 'P-256' &&
    isCoordinate(key.x) && isCoordinate(key.y) && !('d' in key) &&
    typeof envelope.salt === 'string' && /^[A-Za-z0-9+/]{22}==$/.test(envelope.salt) &&
    typeof envelope.iv === 'string' && /^[A-Za-z0-9+/]{16}$/.test(envelope.iv) &&
    typeof envelope.ct === 'string' && envelope.ct.length >= 24 &&
    envelope.ct.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(envelope.ct);
}

function statusOf(report: StoredReport) {
  return report.reason ? { state: report.state, reason: report.reason } : { state: report.state };
}

export function createReportStore(partners: PartnerEntry[], now = Date.now) {
  const reports = new Map<string, StoredReport>();
  const sessions = new Map<string, { partnerId: string; staffId: string; expires: number }>();
  const partnerById = new Map(partners.map((partner) => [partner.id, partner]));
  const events: { event: string; at: number }[] = [];
  const access: AccessEntry[] = [];

  function expire(at: number) {
    for (const [id, report] of reports) {
      const age = at - report.sentAt;
      if (age >= STATUS_TTL_MS) reports.delete(id);
      else if (age >= REPORT_TTL_MS && report.envelope) {
        report.envelope = null;
        report.state = 'expired';
      }
    }
    for (const [token, session] of sessions) {
      if (session.expires <= at) sessions.delete(token);
    }
  }

  async function handle(method: string, path: string, body: Record<string, unknown> = {}): Promise<Res> {
    const at = now();
    expire(at);
    if (method === 'GET' && path === '/api/partner/list') {
      return { status: 200, body: partners.map(({ id, name, publicJwk }) => ({ id, name, publicJwk })) };
    }
    if (method !== 'POST') return missing;

    if (path === '/api/report/send') {
      if (JSON.stringify(body).length > 64_000) return { status: 413, body: { error: 'too_large' } };
      const { codeHash, tokenHash, partnerId, envelope, allowForwarding } = body;
      if (!isHash(codeHash) || !isHash(tokenHash) || typeof partnerId !== 'string' ||
          !partnerById.has(partnerId) || !isEnvelope(envelope) ||
          (allowForwarding !== undefined && typeof allowForwarding !== 'boolean')) return bad;
      const existing = reports.get(codeHash);
      if (existing) {
        if (existing.partnerId !== partnerId || existing.tokenHash !== tokenHash) return conflict;
        return { status: 201, body: { state: 'sent' } };
      }

      const { x, y } = envelope.epk;
      reports.set(codeHash, {
        tokenHash, partnerId, allowForwarding: allowForwarding === true, sentAt: at, state: 'sent',
        envelope: { v: 1, epk: { kty: 'EC', crv: 'P-256', x, y }, salt: envelope.salt, iv: envelope.iv, ct: envelope.ct },
      });
      events.push({ event: 'report.sent', at });
      return { status: 201, body: { state: 'sent' } };
    }

    if (path === '/api/report/status' || path === '/api/report/withdraw') {
      const { codeHash, token } = body;
      if (!isHash(codeHash) || typeof token !== 'string' || token.length !== 24) return missing;
      const digest = await sha256(token);
      const report = reports.get(codeHash);
      if (!report || report.tokenHash !== digest) return missing;
      if (path.endsWith('/withdraw') && report.envelope) {
        report.envelope = null;
        report.state = 'withdrawn';
        events.push({ event: 'report.withdrawn', at });
      }
      return { status: 200, body: statusOf(report) };
    }

    if (path === '/api/partner/login') {
      const { partnerId, staffId, pass } = body;
      if (typeof partnerId !== 'string' || typeof pass !== 'string' || pass.length > 256) return unauthorized;
      const partner = partnerById.get(partnerId);
      const staff = partner?.staff.find(({ id }) => id === staffId);
      const valid = await verifyStaffPassword(pass, staff?.passHash);
      if (!valid || !partner || !staff) return unauthorized;
      const token = makeToken();
      const expiresAt = now() + SESSION_TTL_MS;
      sessions.set(token, { partnerId, staffId: staff.id, expires: expiresAt });
      return { status: 200, body: { token, wrapped: staff.wrapped, name: partner.name, expiresAt } };
    }

    const token = body.session;
    if (typeof token !== 'string') return unauthorized;
    const session = sessions.get(token);
    if (!session) return unauthorized;
    if (path === '/api/partner/logout') {
      sessions.delete(token);
      return { status: 200, body: { signedOut: true } };
    }
    if (path === '/api/partner/inbox') {
      const inbox = Array.from(reports, ([id, report]) => ({ id, report }))
        .filter(({ report }) => report.partnerId === session.partnerId)
        .map(({ id, report }) => ({ id, ...statusOf(report), sentAt: report.sentAt, envelope: report.envelope }));
      return { status: 200, body: inbox };
    }
    if (path === '/api/partner/access') {
      const entries = access.filter((entry) => accessPartners.get(entry) === session.partnerId);
      return { status: 200, body: entries };
    }
    if (path !== '/api/partner/action') return missing;

    const { id, action, reason } = body;
    if (typeof id !== 'string') return bad;
    const report = reports.get(id);
    if (!report || report.partnerId !== session.partnerId) return missing;
    if (action !== 'open' && action !== 'accepted' && action !== 'declined' && action !== 'done') return bad;
    if (!report.envelope) return conflict;
    if (action === 'open') {
      if (report.state === 'sent') report.state = 'seen';
    } else if (action === 'accepted' && (report.state === 'sent' || report.state === 'seen')) {
      report.state = action;
    } else if (action === 'done' && report.state === 'accepted') {
      report.state = action;
      report.envelope = null;
    } else if (action === 'declined' && (report.state === 'sent' || report.state === 'seen')) {
      if (reason !== 'full' && reason !== 'not-right' && reason !== 'outside-area') return bad;
      report.state = action;
      report.reason = reason;
      report.envelope = null;
    } else {
      return conflict;
    }

    const entry: AccessEntry = { staffId: session.staffId, ref: id.slice(0, 8), action, at };
    access.push(entry);
    accessPartners.set(entry, session.partnerId);
    events.push({ event: 'report.' + action, at });
    return { status: 200, body: statusOf(report) };
  }

  const accessPartners = new WeakMap<AccessEntry, string>();
  return { handle, events, access };
}

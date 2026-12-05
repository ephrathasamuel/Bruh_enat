import { makeToken, sha256, type DeclineReason, type Envelope, type ReportState, type WrappedKey } from './report';
import { verifyStaffPassword } from './staff-password';
import { memoryKv, type Change, type Check, type Kv } from './kv';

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
  allowForwarding: boolean;
  state: ReportState;
  reason?: DeclineReason;
  access: AccessEntry[];
}

interface StaffSession { partnerId: string; staffId: string; expires: number }
const keyspace = 'bruh:{report-v1}:';
const statusKey = (id: string) => keyspace + 'status:' + id;
const envelopeKey = (id: string) => keyspace + 'envelope:' + id;
const partnerIndex = (id: string) => keyspace + 'inbox:' + Buffer.from(id).toString('base64url') + ':';
const sessionKey = (digest: string) => keyspace + 'session:' + digest;
const statusChange = (id: string, report: StoredReport): Change =>
  ({ key: statusKey(id), value: JSON.stringify(report), expiresAt: report.sentAt + STATUS_TTL_MS });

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

export function createReportStore(partners: PartnerEntry[], now = Date.now, storage?: Kv) {
  const kv = storage ?? memoryKv(now);
  const partnerById = new Map(partners.map((partner) => [partner.id, partner]));
  const events: { event: string; at: number }[] = [];
  const access: AccessEntry[] = [];

  function log(event: string, at: number) {
    if (!storage) events.push({ event, at });
  }

  function snapshot(id: string, metadata: string | null, ciphertext: string | null) {
    if (metadata === null) return null;
    const report = JSON.parse(metadata) as StoredReport;
    const active = report.state === 'sent' || report.state === 'seen' || report.state === 'accepted';
    const envelope = active && ciphertext !== null && now() < report.sentAt + REPORT_TTL_MS
      ? JSON.parse(ciphertext) as Envelope : null;
    if (active && !envelope) report.state = 'expired';
    const checks: Check[] = [{ key: statusKey(id), value: metadata }, { key: envelopeKey(id), value: ciphertext }];
    return { report, envelope, checks };
  }

  async function readReport(id: string) {
    const [metadata, ciphertext] = await kv.read([statusKey(id), envelopeKey(id)]);
    return snapshot(id, metadata, ciphertext);
  }

  async function readPartnerReports(partnerId: string, withEnvelopes: boolean) {
    const prefix = partnerIndex(partnerId);
    const ids = (await kv.list(prefix)).map((key) => key.slice(prefix.length)).filter(isHash);
    const result: { id: string; report: StoredReport; envelope: Envelope | null }[] = [];
    for (let offset = 0; offset < ids.length; offset += 16) {
      const batch = ids.slice(offset, offset + 16);
      const values = await kv.read(batch.flatMap((id) => withEnvelopes ? [statusKey(id), envelopeKey(id)] : [statusKey(id)]));
      for (const [index, id] of batch.entries()) {
        if (withEnvelopes) {
          const current = snapshot(id, values[index * 2], values[index * 2 + 1]);
          if (current?.report.partnerId === partnerId) result.push({ id, report: current.report, envelope: current.envelope });
        } else if (values[index] !== null) {
          const report = JSON.parse(values[index]!) as StoredReport;
          if (report.partnerId === partnerId) result.push({ id, report, envelope: null });
        }
      }
    }
    return result;
  }

  async function handle(method: string, path: string, body: Record<string, unknown> = {}): Promise<Res> {
    const at = now();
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
      const { x, y } = envelope.epk;
      const safeEnvelope: Envelope = {
        v: 1, epk: { kty: 'EC', crv: 'P-256', x, y }, salt: envelope.salt, iv: envelope.iv, ct: envelope.ct,
      };
      const report: StoredReport = { tokenHash, partnerId, allowForwarding: allowForwarding === true, sentAt: at, state: 'sent', access: [] };
      const created = await kv.compareAndWrite([{ key: statusKey(codeHash), value: null }], [
        statusChange(codeHash, report),
        { key: envelopeKey(codeHash), value: JSON.stringify(safeEnvelope), expiresAt: at + REPORT_TTL_MS },
        { key: partnerIndex(partnerId) + codeHash, value: '1', expiresAt: at + STATUS_TTL_MS },
      ]);
      if (created) log('report.sent', at);
      else {
        const [value] = await kv.read([statusKey(codeHash)]);
        if (value === null) throw new Error('Report changed during submission');
        const existing = JSON.parse(value) as StoredReport;
        if (existing.partnerId !== partnerId || existing.tokenHash !== tokenHash) return conflict;
      }
      return { status: 201, body: { state: 'sent' } };
    }

    if (path === '/api/report/status' || path === '/api/report/withdraw') {
      const { codeHash, token } = body;
      if (!isHash(codeHash) || typeof token !== 'string' || token.length !== 24) return missing;
      const digest = await sha256(token);
      for (let attempt = 0; attempt < 4; attempt++) {
        const current = await readReport(codeHash);
        if (!current || current.report.tokenHash !== digest) return missing;
        const { report, envelope, checks } = current;
        if (!path.endsWith('/withdraw') || !envelope) return { status: 200, body: statusOf(report) };
        report.state = 'withdrawn';
        if (await kv.compareAndWrite(checks, [statusChange(codeHash, report), { key: envelopeKey(codeHash), value: null }])) {
          log('report.withdrawn', at);
          return { status: 200, body: statusOf(report) };
        }
      }
      throw new Error('Report changed during withdrawal');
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
      const key = sessionKey(await sha256(token));
      const session: StaffSession = { partnerId, staffId: staff.id, expires: expiresAt };
      if (!await kv.compareAndWrite([{ key, value: null }], [{ key, value: JSON.stringify(session), expiresAt }])) {
        throw new Error('Session collision');
      }
      return { status: 200, body: { token, wrapped: staff.wrapped, name: partner.name, expiresAt } };
    }

    const token = body.session;
    if (typeof token !== 'string' || token.length !== 24) return unauthorized;
    const key = sessionKey(await sha256(token));
    const [value] = await kv.read([key]);
    if (value === null) return unauthorized;
    const session = JSON.parse(value) as StaffSession;
    if (session.expires <= now()) return unauthorized;
    if (path === '/api/partner/logout') {
      await kv.compareAndWrite([{ key, value }], [{ key, value: null }]);
      return { status: 200, body: { signedOut: true } };
    }
    if (path === '/api/partner/inbox') {
      const reports = await readPartnerReports(session.partnerId, true);
      if ((await kv.read([key]))[0] !== value) return unauthorized;
      const inbox = reports.map(({ id, report, envelope }) => ({ id, ...statusOf(report), sentAt: report.sentAt, envelope }));
      return { status: 200, body: inbox };
    }
    if (path === '/api/partner/access') {
      const reports = await readPartnerReports(session.partnerId, false);
      if ((await kv.read([key]))[0] !== value) return unauthorized;
      const entries = reports.flatMap(({ report }) => report.access).sort((a, b) => a.at - b.at);
      return { status: 200, body: entries };
    }
    if (path !== '/api/partner/action') return missing;

    const { id, action, reason } = body;
    if (!isHash(id)) return bad;
    if (action !== 'open' && action !== 'accepted' && action !== 'declined' && action !== 'done') return bad;
    const current = await readReport(id);
    if (!current || current.report.partnerId !== session.partnerId) return missing;
    const { report, envelope, checks } = current;
    if (!envelope) return conflict;
    if (action === 'open') {
      if (report.state === 'sent') report.state = 'seen';
    } else if (action === 'accepted' && (report.state === 'sent' || report.state === 'seen')) {
      report.state = action;
    } else if (action === 'done' && report.state === 'accepted') {
      report.state = action;
    } else if (action === 'declined' && (report.state === 'sent' || report.state === 'seen')) {
      if (reason !== 'full' && reason !== 'not-right' && reason !== 'outside-area') return bad;
      report.state = action;
      report.reason = reason;
    } else {
      return conflict;
    }

    const entry: AccessEntry = { staffId: session.staffId, ref: id.slice(0, 8), action, at };
    report.access = [...report.access, entry].slice(-100);
    const changes = [statusChange(id, report)];
    if (action === 'done' || action === 'declined') changes.push({ key: envelopeKey(id), value: null });
    if (!await kv.compareAndWrite([...checks, { key, value }], changes)) {
      return (await kv.read([key]))[0] === value ? conflict : unauthorized;
    }
    if (!storage) access.push(entry);
    log('report.' + action, at);
    return { status: 200, body: statusOf(report) };
  }

  return { handle, events, access };
}

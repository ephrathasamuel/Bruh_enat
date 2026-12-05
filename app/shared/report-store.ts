import { makeToken, sha256, type CaseState, type DeclineReason, type Envelope, type StatusAnswer, type WrappedKey } from './report.js';
import { verifyStaffPassword } from './staff-password.js';
import { memoryKv, type Change, type Check, type Kv } from './kv.js';
import { referralServices } from './partner-workflow.js';

export const REPORT_TTL_MS = 24 * 3600_000;
export const STATUS_TTL_MS = 7 * REPORT_TTL_MS;
const SESSION_TTL_MS = 3600_000;

export interface StaffEntry { id: string; passHash: string; wrapped: WrappedKey }
export interface PartnerEntry { id: string; name: string; publicJwk: JsonWebKey; staff: StaffEntry[] }
export interface AccessEntry { staffId: string; ref: string; action: 'open' | 'accepted' | 'in-progress' | 'referred' | 'declined' | 'done'; at: number }
export type Res = { status: number; body: unknown };

interface StoredReport {
  partnerId: string;
  tokenHash: string;
  sentAt: number;
  allowForwarding: boolean;
  state: CaseState;
  reason?: DeclineReason;
  access: AccessEntry[];
  steps?: CaseState[];
  referralId?: string;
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
const forbidden: Res = { status: 403, body: { error: 'not_allowed' } };
const referralPartners = new Set<string>(Object.values(referralServices));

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

function statusOf(report: StoredReport): StatusAnswer {
  return report.reason ? { state: report.state, reason: report.reason } : { state: report.state };
}

function stepsOf(report: StoredReport): CaseState[] {
  if (report.steps?.length) return report.steps;
  return report.state === 'sent' ? ['sent'] : ['sent', report.state];
}

function changeState(report: StoredReport, state: CaseState): void {
  if (report.state === state) return;
  report.steps = [...stepsOf(report), state];
  report.state = state;
}

function safeEnvelope(envelope: Envelope): Envelope {
  const { x, y } = envelope.epk;
  return { v: 1, epk: { kty: 'EC', crv: 'P-256', x, y }, salt: envelope.salt, iv: envelope.iv, ct: envelope.ct };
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
    const active = report.state === 'sent' || report.state === 'seen' || report.state === 'accepted' || report.state === 'in-progress';
    const envelope = active && ciphertext !== null && now() < report.sentAt + REPORT_TTL_MS
      ? JSON.parse(ciphertext) as Envelope : null;
    if (active && !envelope) changeState(report, 'expired');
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
      const report: StoredReport = { tokenHash, partnerId, allowForwarding: allowForwarding === true, sentAt: at, state: 'sent', access: [], steps: ['sent'] };
      const created = await kv.compareAndWrite([{ key: statusKey(codeHash), value: null }], [
        statusChange(codeHash, report),
        { key: envelopeKey(codeHash), value: JSON.stringify(safeEnvelope(envelope)), expiresAt: at + REPORT_TTL_MS },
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
        const destination = report.referralId ? await readReport(report.referralId) : null;
        const answer = (): StatusAnswer => ({
          ...statusOf(report),
          ...(body.details === true && {
            steps: stepsOf(report),
            ...(destination && { referral: {
              to: partnerById.get(destination.report.partnerId)?.name ?? destination.report.partnerId,
              steps: stepsOf(destination.report),
            } }),
          }),
        });
        if (!path.endsWith('/withdraw') || (!envelope && !destination?.envelope)) return { status: 200, body: answer() };
        changeState(report, 'withdrawn');
        const changes: Change[] = [statusChange(codeHash, report), { key: envelopeKey(codeHash), value: null }];
        if (report.referralId && destination?.envelope) {
          changeState(destination.report, 'withdrawn');
          checks.push(...destination.checks);
          changes.push(statusChange(report.referralId, destination.report), { key: envelopeKey(report.referralId), value: null });
        }
        if (await kv.compareAndWrite(checks, changes)) {
          log('report.withdrawn', at);
          return { status: 200, body: answer() };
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
      const inbox = reports.map(({ id, report, envelope }) => ({
        id, ...statusOf(report), sentAt: report.sentAt, envelope, allowForwarding: report.allowForwarding === true,
      }));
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
    if (action !== 'open' && action !== 'accepted' && action !== 'in-progress' && action !== 'referred' &&
        action !== 'declined' && action !== 'done') return bad;
    const current = await readReport(id);
    if (!current || current.report.partnerId !== session.partnerId) return missing;
    const { report, envelope, checks } = current;
    if (!envelope) {
      if (action === 'referred' && report.state === 'referred' && report.referralId && typeof body.to === 'string' &&
          (await readReport(report.referralId))?.report.partnerId === body.to) {
        if ((await kv.read([key]))[0] !== value) return unauthorized;
        return { status: 200, body: statusOf(report) };
      }
      return conflict;
    }
    const extraChanges: Change[] = [];
    if (action === 'open') {
      if (report.state === 'sent') changeState(report, 'seen');
    } else if (action === 'accepted' && (report.state === 'sent' || report.state === 'seen')) {
      changeState(report, action);
    } else if (action === 'in-progress' && report.state === 'accepted') {
      changeState(report, action);
    } else if (action === 'referred' && report.state === 'in-progress') {
      if (!report.allowForwarding) return forbidden;
      const { to, envelope: forwarded } = body;
      if (typeof to !== 'string' || !referralPartners.has(to) || !partnerById.has(to) || to === report.partnerId ||
          !isEnvelope(forwarded)) return bad;
      if (JSON.stringify(body).length > 64_000) return { status: 413, body: { error: 'too_large' } };
      const referralId = await sha256('referral:' + id);
      const destination: StoredReport = {
        partnerId: to, tokenHash: report.tokenHash, sentAt: report.sentAt, allowForwarding: false,
        state: 'sent', steps: ['sent'], access: [],
      };
      checks.push({ key: statusKey(referralId), value: null });
      extraChanges.push(
        statusChange(referralId, destination),
        { key: envelopeKey(referralId), value: JSON.stringify(safeEnvelope(forwarded)), expiresAt: report.sentAt + REPORT_TTL_MS },
        { key: partnerIndex(to) + referralId, value: '1', expiresAt: report.sentAt + STATUS_TTL_MS },
      );
      report.referralId = referralId;
      changeState(report, action);
    } else if (action === 'done' && report.state === 'in-progress') {
      changeState(report, action);
    } else if (action === 'declined' && (report.state === 'sent' || report.state === 'seen')) {
      if (reason !== 'full' && reason !== 'not-right' && reason !== 'outside-area') return bad;
      changeState(report, action);
      report.reason = reason;
    } else {
      return conflict;
    }

    const entry: AccessEntry = { staffId: session.staffId, ref: id.slice(0, 8), action, at };
    report.access = [...report.access, entry].slice(-100);
    const changes = [statusChange(id, report), ...extraChanges];
    if (action === 'done' || action === 'declined' || action === 'referred') changes.push({ key: envelopeKey(id), value: null });
    if (!await kv.compareAndWrite([...checks, { key, value }], changes)) {
      return (await kv.read([key]))[0] === value ? conflict : unauthorized;
    }
    if (!storage) access.push(entry);
    log('report.' + action, at);
    return { status: 200, body: statusOf(report) };
  }

  return { handle, events, access };
}

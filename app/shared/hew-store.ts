import { hewFollowUp, HEW_DAY_MS, type HewCase } from './hew.js';
import { makeCode, makeToken, sha256 } from './report.js';
import { hashStaffPassword, verifyStaffPassword } from './staff-password.js';

export const HEW_SESSION_MS = 8 * 3600_000;

interface Worker { id: string; pass: string }
interface Session { workerId: string; expiresAt: number }
const denied = { status: 401, body: { error: 'unauthorized' } };
const invalid = { status: 400, body: { error: 'bad_request' } };
const defaultWorkers: Worker[] = [{ id: 'hew.demo01', pass: 'hew-demo-01' }];

export function createHewStore(now = Date.now, workers = defaultWorkers) {
  const sessions = new Map<string, Session>();
  const cases = new Map<string, { workerId: string; value: HewCase; expiresAt: number }>();
  const accounts = new Map(workers.map(({ id, pass }) => [id, hashStaffPassword(pass)]));

  async function handle(method: string, path: string, body: Record<string, unknown> = {}) {
    if (method !== 'POST') return { status: 405, body: { error: 'method_not_allowed' } };
    const at = now();
    for (const [key, session] of sessions) if (session.expiresAt <= at) sessions.delete(key);
    for (const [key, entry] of cases) if (entry.expiresAt <= at) cases.delete(key);

    if (path === '/api/hew/login') {
      const { workerId, pass } = body;
      if (typeof workerId !== 'string' || workerId.length > 64 || typeof pass !== 'string' || pass.length > 256) return denied;
      if (!await verifyStaffPassword(pass, await accounts.get(workerId))) return denied;
      const token = makeToken();
      const expiresAt = now() + HEW_SESSION_MS;
      sessions.set(await sha256(token), { workerId, expiresAt });
      return { status: 200, body: { token, expiresAt } };
    }

    const { session: token } = body;
    if (typeof token !== 'string' || token.length !== 24) return denied;
    const key = await sha256(token);
    const session = sessions.get(key);
    if (!session || session.expiresAt <= now()) return denied;
    if (path === '/api/hew/logout') {
      sessions.delete(key);
      return { status: 200, body: { signedOut: true } };
    }

    if (path === '/api/hew/visit') {
      if (Object.keys(body).some((field) => !['session', 'privateRoom', 'urgent', 'choice'].includes(field))) return invalid;
      const { privateRoom, urgent, choice } = body;
      if (privateRoom !== true || typeof urgent !== 'boolean' || (choice !== 'keep-code' && choice !== 'conversation-concept')) return invalid;
      let code = makeCode();
      while (cases.has(code)) code = makeCode();
      const value: HewCase = { code, followUpAt: hewFollowUp(at, urgent), choice };
      cases.set(code, { workerId: session.workerId, value, expiresAt: at + 7 * HEW_DAY_MS });
      return { status: 201, body: value };
    }

    if (path === '/api/hew/cases') {
      return { status: 200, body: [...cases.values()].filter((entry) => entry.workerId === session.workerId)
        .map(({ value }) => value).sort((a, b) => a.followUpAt - b.followUpAt) };
    }
    return { status: 404, body: { error: 'not_found' } };
  }

  return { handle };
}

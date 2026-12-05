import { describe, expect, it } from 'vitest';
import { encryptReport, generatePartnerKeys, makeToken, sha256, wrapPrivateKey } from './report.js';
import { createReportStore, REPORT_TTL_MS, STATUS_TTL_MS } from './report-store.js';
import { hashStaffPassword } from './staff-password.js';

const pass = 'synthetic staff passphrase';
const staffHash = hashStaffPassword(pass);

async function fixture() {
  const keys = await generatePartnerKeys();
  const staff = { id: 'staff', passHash: await staffHash, wrapped: await wrapPrivateKey(keys.privateJwk, pass, 1000) };
  let now = 1000;
  const store = createReportStore([
    { id: 'partner', name: 'Demo partner', publicJwk: keys.publicJwk, staff: [staff] },
    { id: 'other', name: 'Other demo partner', publicJwk: keys.publicJwk, staff: [staff] },
  ], () => now);
  const token = makeToken();
  const codeHash = await sha256('ABCD-EFGH');
  const envelope = await encryptReport({
    v: 1, synthetic: true, code: 'ABCD-EFGH', harm: [], needs: ['legal'], urgency: 'days', lang: 'en', contact: 'i-call',
  }, keys.publicJwk);
  const submission = { partnerId: 'partner', codeHash, tokenHash: await sha256(token), envelope };
  const post = (path: string, body: Record<string, unknown>) => store.handle('POST', '/api/' + path, body);
  const login = async (partnerId = 'partner') => {
    const response = await post('partner/login', { partnerId, staffId: staff.id, pass });
    const { token, expiresAt } = response.body as { token: string; expiresAt: number };
    expect(expiresAt).toBe(now + 3600_000);
    return token;
  };
  expect((await post('report/send', submission)).status).toBe(201);
  return { store, post, submission, codeHash, token, login, advance: (ms: number) => { now += ms; } };
}

describe('rehearsal report store', () => {
  it('records staff access without case content and isolates partner inboxes and access lists', async () => {
    const { store, post, login, codeHash, submission } = await fixture();
    const session = await login();
    const other = await login('other');
    expect((await post('partner/inbox', { session })).body).toMatchObject([{ id: codeHash, envelope: submission.envelope }]);
    expect((await post('partner/inbox', { session: other })).body).toEqual([]);
    expect((await post('partner/action', { session: other, id: codeHash, action: 'open' })).status).toBe(404);
    expect((await post('partner/action', { session, id: codeHash, action: 'open' })).status).toBe(200);
    expect((await post('partner/access', { session })).body).toEqual([
      { staffId: 'staff', ref: codeHash.slice(0, 8), action: 'open', at: 1000 },
    ]);
    expect((await post('partner/access', { session: other })).body).toEqual([]);
    expect(store.events).toEqual([{ event: 'report.sent', at: 1000 }, { event: 'report.open', at: 1000 }]);
  });

  it('withdraws the report and removes its ciphertext', async () => {
    const { post, login, codeHash, token } = await fixture();
    expect((await post('report/withdraw', { codeHash, token })).body).toEqual({ state: 'withdrawn' });
    expect((await post('partner/inbox', { session: await login() })).body).toMatchObject([{ envelope: null }]);
  });

  it('expires ciphertext at 24 hours and removes status at seven days', async () => {
    const { post, login, codeHash, token, advance } = await fixture();
    advance(REPORT_TTL_MS);
    expect((await post('report/status', { codeHash, token })).body).toEqual({ state: 'expired' });
    expect((await post('partner/inbox', { session: await login() })).body).toMatchObject([{ envelope: null }]);
    advance(STATUS_TTL_MS - REPORT_TTL_MS);
    expect((await post('report/status', { codeHash, token })).status).toBe(404);
  });

  it('declines with a reason and removes the ciphertext', async () => {
    const { post, login, codeHash, token } = await fixture();
    const session = await login();
    expect((await post('partner/action', { session, id: codeHash, action: 'declined', reason: 'full' })).status).toBe(200);
    expect((await post('report/status', { codeHash, token })).body).toEqual({ state: 'declined', reason: 'full' });
    expect((await post('partner/inbox', { session })).body).toMatchObject([{ envelope: null }]);
  });

  it('returns the same response for an unknown reference and a wrong token', async () => {
    const { post, codeHash, token } = await fixture();
    const wrong = await post('report/status', { codeHash, token: makeToken() });
    expect(wrong.status).toBe(404);
    expect(await post('report/status', { codeHash: await sha256('unknown'), token })).toEqual(wrong);
  });

  it('accepts the original receipt on retry without duplicating or replacing the case', async () => {
    const { store, post, login, submission } = await fixture();
    expect((await post('report/send', { ...submission, allowForwarding: true })).status).toBe(201);
    expect((await post('report/send', { ...submission, tokenHash: await sha256(makeToken()) })).status).toBe(409);
    expect((await post('partner/inbox', { session: await login() })).body).toMatchObject([{ envelope: submission.envelope }]);
    expect(store.events).toHaveLength(1);
  });

  it('invalidates a session on logout or after one hour', async () => {
    const { post, login, advance } = await fixture();
    const session = await login();
    expect((await post('partner/logout', { session })).status).toBe(200);
    expect((await post('partner/inbox', { session })).status).toBe(401);
    const second = await login();
    advance(3600_000);
    expect((await post('partner/inbox', { session: second })).status).toBe(401);
  });
});

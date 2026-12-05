import { describe, expect, it } from 'vitest';
import { memoryKv } from './kv.js';
import { encryptReport, generatePartnerKeys, makeToken, sha256, wrapPrivateKey } from './report.js';
import { reportHandler } from './report-http.js';
import { createReportStore, REPORT_TTL_MS, STATUS_TTL_MS } from './report-store.js';
import { hashStaffPassword } from './staff-password.js';

const pass = 'Fictional staff passphrase';

async function setup() {
  let time = 1_700_000_000_000;
  const now = () => time;
  const kv = memoryKv(now);
  const keys = await generatePartnerKeys();
  const partner = { id: 'fixture', name: 'Fictional service', publicJwk: keys.publicJwk, staff: [{
    id: 'staff', passHash: await hashStaffPassword(pass), wrapped: await wrapPrivateKey(keys.privateJwk, pass, 1000),
  }] };
  const connect = () => createReportStore([partner], now, kv);
  const code = 'DEMO-TEST';
  const codeHash = await sha256(code);
  const token = makeToken();
  const envelope = await encryptReport({
    v: 1, synthetic: true, code, harm: [], needs: ['legal'], urgency: 'days', lang: 'en', contact: 'i-call', note: 'Fictional note',
  }, keys.publicJwk);
  const submission = { partnerId: partner.id, codeHash, tokenHash: await sha256(token), envelope, allowForwarding: false };
  function request(path: string, data: Record<string, unknown>, allowed?: () => Promise<boolean>) {
    const url = '/api/' + path;
    return reportHandler('POST', url, connect, allowed)(new Request('https://demo.invalid' + url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
    }));
  }
  return { kv, submission, codeHash, token, request, advance: (ms: number) => { time += ms; } };
}

describe('persistent report routes', () => {
  it('keeps data across fresh route invocations and accepts concurrent identical retries once', async () => {
    const { kv, submission, request, codeHash } = await setup();
    const responses = await Promise.all([request('report/send', submission), request('report/send', submission)]);
    expect(responses.map(({ status }) => status)).toEqual([201, 201]);
    expect(responses[0].headers.get('cache-control')).toBe('no-store');
    const login = await request('partner/login', { partnerId: 'fixture', staffId: 'staff', pass });
    const { token: session } = await login.json() as { token: string };
    const keys = await kv.list('');
    expect(keys.some((key) => key.includes(session))).toBe(false);
    expect(await (await request('partner/inbox', { session })).json()).toMatchObject([{ id: codeHash, envelope: submission.envelope }]);
    expect((await request('partner/action', { session, id: codeHash, action: 'open' })).status).toBe(200);
    expect(await (await request('partner/access', { session })).json()).toMatchObject([{ action: 'open', staffId: 'staff' }]);
    expect((await request('partner/logout', { session })).status).toBe(200);
    expect((await request('partner/inbox', { session })).status).toBe(401);
  });

  it('sets separate expiry for ciphertext and status without a cleanup request', async () => {
    const { kv, submission, request, codeHash, token, advance } = await setup();
    expect((await request('report/send', submission)).status).toBe(201);
    const key = (await kv.list('')).find((entry) => entry.includes(':envelope:'));
    expect(key).toBeDefined();
    advance(REPORT_TTL_MS - 1);
    expect((await kv.read([key!]))[0]).not.toBeNull();
    advance(1);
    expect(await kv.read([key!])).toEqual([null]);
    expect(await (await request('report/status', { codeHash, token })).json()).toEqual({ state: 'expired' });
    advance(STATUS_TTL_MS - REPORT_TTL_MS);
    expect(await kv.list('')).toEqual([]);
    expect((await request('report/status', { codeHash, token })).status).toBe(404);
  });

  it('does not restore a withdrawn envelope when a submission is retried', async () => {
    const { kv, submission, request, codeHash, token } = await setup();
    expect((await request('report/send', submission)).status).toBe(201);
    expect(await (await request('report/withdraw', { codeHash, token })).json()).toEqual({ state: 'withdrawn' });
    expect((await request('report/send', submission)).status).toBe(201);
    expect((await kv.list('')).some((key) => key.includes(':envelope:'))).toBe(false);
    expect(await (await request('report/status', { codeHash, token })).json()).toEqual({ state: 'withdrawn' });
  });

  it('preserves one terminal transition when a staff action and withdrawal race', async () => {
    const { kv, submission, request, codeHash, token } = await setup();
    await request('report/send', submission);
    const login = await request('partner/login', { partnerId: 'fixture', staffId: 'staff', pass });
    const { token: session } = await login.json() as { token: string };
    await request('partner/action', { session, id: codeHash, action: 'accepted' });
    await request('partner/action', { session, id: codeHash, action: 'in-progress' });
    const [completion, withdrawal] = await Promise.all([
      request('partner/action', { session, id: codeHash, action: 'done' }),
      request('report/withdraw', { codeHash, token }),
    ]);
    const result = await withdrawal.json() as { state: string };
    expect(result.state).toBe(completion.status === 200 ? 'done' : 'withdrawn');
    expect(await (await request('report/status', { codeHash, token })).json()).toEqual(result);
    expect((await kv.list('')).some((key) => key.includes(':envelope:'))).toBe(false);
  });

  it('rejects oversized bodies and does not process a rate-limited submission', async () => {
    const { kv, submission, request } = await setup();
    expect((await request('report/send', { extra: 'x'.repeat(65_000) })).status).toBe(413);
    expect((await request('report/send', submission, async () => false)).status).toBe(429);
    expect(await kv.list('')).toEqual([]);
  });
});

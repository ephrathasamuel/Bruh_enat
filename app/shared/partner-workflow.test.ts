import { describe, expect, it } from 'vitest';
import { decryptReport, encryptReport, generatePartnerKeys, makeToken, sha256, wrapPrivateKey, type Envelope, type ReportPayload } from './report.js';
import { createReportStore, REPORT_TTL_MS } from './report-store.js';
import { referralSummary, referralTargets } from './partner-workflow.js';
import { hashStaffPassword } from './staff-password.js';

const pass = 'Fictional staff demo passphrase';
const passHash = hashStaffPassword(pass);
const payload: ReportPayload = {
  v: 1, synthetic: true, code: 'DEMO-TEST', harm: [], needs: ['health', 'legal'],
  urgency: 'days', lang: 'en', contact: 'safe-number', safeNumber: '000000000',
  safeTime: 'After lunch', note: 'Fictional note stays with the source',
  log: [{ at: 1000, types: [], text: 'Fictional private attachment' }],
};

async function setup(allowForwarding: boolean) {
  let clock = 1000;
  const [source, receiving] = await Promise.all([generatePartnerKeys(), generatePartnerKeys()]);
  const [first, second] = await Promise.all([source, receiving].map(async ({ publicJwk, privateJwk }, index) => ({
    id: ['svc.ewla', 'demo.osc'][index], name: ['Fictional legal service', 'Fictional health service'][index], publicJwk,
    staff: [{ id: 'staff', passHash: await passHash, wrapped: await wrapPrivateKey(privateJwk, pass, 1000) }],
  })));
  const store = createReportStore([first, second], () => clock);
  const post = (path: string, body: Record<string, unknown>) => store.handle('POST', '/api/' + path, body);
  async function login(partnerId: string) {
    const result = await post('partner/login', { partnerId, staffId: 'staff', pass });
    return (result.body as { token: string }).token;
  }
  const [session, recipientSession] = await Promise.all([login(first.id), login(second.id)]);
  const token = makeToken();
  const id = await sha256(payload.code);
  const original = await encryptReport(payload, source.publicJwk);
  const forwarded = await encryptReport(referralSummary(payload), receiving.publicJwk);
  const submission = { partnerId: first.id, codeHash: id, tokenHash: await sha256(token), allowForwarding, envelope: original };
  expect((await post('report/send', submission)).status).toBe(201);
  async function action(action: string, extra: Record<string, unknown> = {}) {
    return post('partner/action', { session, id, action, ...extra });
  }
  async function start() {
    expect((await action('accepted')).status).toBe(200);
    expect((await action('in-progress')).status).toBe(200);
  }
  return { post, login, id, token, session, recipientSession, receiving, source, start, action, submission,
    referral: { to: second.id, envelope: forwarded }, advance: (ms: number) => { clock += ms; } };
}

describe('partner forwarding', () => {
  it('keeps personal notes and attachments out of the forwarded summary', () => {
    const summary = referralSummary(payload);
    expect(summary).toMatchObject({ code: payload.code, safeNumber: payload.safeNumber, safeTime: payload.safeTime });
    expect(summary).not.toHaveProperty('note');
    expect(summary).not.toHaveProperty('log');
    expect(referralTargets(payload.needs, 'svc.ewla')).toEqual(['demo.osc']);
    expect(referralTargets(['psychosocial'], 'svc.ewla')).toEqual([]);
  });

  it('rejects forwarding without original consent despite later flags or retries', async () => {
    const { post, start, action, referral, submission, recipientSession } = await setup(false);
    await start();
    expect((await post('report/send', { ...submission, allowForwarding: true })).status).toBe(201);
    expect((await action('referred', { ...referral, consent: true, allowForwarding: true })).status).toBe(403);
    expect((await post('partner/inbox', { session: recipientSession })).body).toEqual([]);
  });

  it('requires the owning partner and an in-progress case before forwarding', async () => {
    const { post, id, start, action, referral, recipientSession } = await setup(true);
    expect((await action('referred', referral)).status).toBe(409);
    expect((await action('done')).status).toBe(409);
    await start();
    expect((await post('partner/action', { session: recipientSession, id, action: 'referred', ...referral })).status).toBe(404);
    expect((await action('referred', { ...referral, to: 'svc.ewla' })).status).toBe(400);
  });

  it('makes one forwarded case, removes the source envelope, and tracks the receiving service', async () => {
    const { post, id, token, session, recipientSession, source, receiving, start, action, referral } = await setup(true);
    await start();
    expect((await action('referred', referral)).status).toBe(200);
    expect((await action('referred', referral)).status).toBe(200);
    expect((await post('partner/inbox', { session })).body).toMatchObject([{ envelope: null, state: 'referred' }]);
    const inbox = (await post('partner/inbox', { session: recipientSession })).body as { id: string; envelope: Envelope; allowForwarding: boolean }[];
    expect(inbox).toHaveLength(1);
    expect(inbox[0].allowForwarding).toBe(false);
    await expect(decryptReport(inbox[0].envelope, source.privateJwk)).rejects.toThrow();
    await expect(decryptReport(inbox[0].envelope, receiving.privateJwk)).resolves.toEqual(referralSummary(payload));
    expect((await post('partner/action', { session: recipientSession, id: inbox[0].id, action: 'open' })).status).toBe(200);
    expect((await post('report/status', { codeHash: id, token, details: true })).body).toEqual({
      state: 'referred', steps: ['sent', 'accepted', 'in-progress', 'referred'],
      referral: { to: 'Fictional health service', steps: ['sent', 'seen'] },
    });
  });

  it('withdraws an active forwarded copy and reports both histories', async () => {
    const { post, id, token, recipientSession, start, action, referral } = await setup(true);
    await start();
    expect((await action('referred', referral)).status).toBe(200);
    const withdrawn = await post('report/withdraw', { codeHash: id, token, details: true });
    expect(withdrawn.body).toMatchObject({
      state: 'withdrawn',
      referral: { steps: ['sent', 'withdrawn'] },
    });
    expect((await post('partner/inbox', { session: recipientSession })).body).toMatchObject([{ state: 'withdrawn', envelope: null }]);
  });

  it('keeps the original ciphertext deadline when forwarding', async () => {
    const { post, login, id, token, start, action, referral, advance } = await setup(true);
    await start();
    advance(REPORT_TTL_MS - 1);
    expect((await action('referred', { ...referral, session: await login('svc.ewla') })).status).toBe(200);
    advance(1);
    const status = (await post('report/status', { codeHash: id, token, details: true })).body;
    expect(status).toMatchObject({ state: 'referred', referral: { steps: ['sent', 'expired'] } });
  });
});

import { describe, expect, it } from 'vitest';
import partners from '../content/demo/partners.json' with { type: 'json' };
import { encryptReport, decryptReport, sha256, unwrapPrivateKey, type ReportPayload } from './report.js';
import { createReportStore } from './report-store.js';
import { hashStaffPassword, STAFF_PASSWORD_ITERATIONS, verifyStaffPassword } from './staff-password.js';

describe('staff passphrase verification', () => {
  it('uses a different salt for each hash of the same passphrase', async () => {
    const passphrase = 'fictional fixture passphrase';
    const [first, second] = await Promise.all([hashStaffPassword(passphrase), hashStaffPassword(passphrase)]);
    expect(first.split('$').slice(0, 2)).toEqual(['pbkdf2-sha256', String(STAFF_PASSWORD_ITERATIONS)]);
    expect(first.split('$')[2]).not.toEqual(second.split('$')[2]);
    await expect(verifyStaffPassword(passphrase, first)).resolves.toBe(true);
    await expect(verifyStaffPassword('wrong passphrase', first)).resolves.toBe(false);
    await expect(verifyStaffPassword(passphrase, await sha256(passphrase))).resolves.toBe(false);
  });

  it('authenticates the migrated demo fixture and preserves its report decryption key', async () => {
    const store = createReportStore(partners);
    const partner = partners[0];
    const staffId = 'ewla.staff01';
    const pass = 'ewla-demo-01';
    const login = await store.handle('POST', '/api/partner/login', { partnerId: partner.id, staffId, pass });
    expect(login).toMatchObject({ status: 200, body: { name: 'Sample legal aid service (DEMO, not a real service)' } });
    const invalid = await store.handle('POST', '/api/partner/login', { partnerId: partner.id, staffId, pass: 'incorrect' });
    expect(invalid).toEqual(await store.handle('POST', '/api/partner/login', { partnerId: partner.id, staffId: 'missing', pass }));
    expect(invalid.status).toBe(401);
    const wrapped = partner.staff.find(({ id }) => id === staffId)!.wrapped;
    expect(wrapped.iterations).toBe(STAFF_PASSWORD_ITERATIONS);
    const report: ReportPayload = {
      v: 1, synthetic: true, code: 'DEMO-TEST', harm: [], needs: ['legal'], urgency: 'days', lang: 'en', contact: 'i-call',
    };
    const envelope = await encryptReport(report, partner.publicJwk);
    await expect(decryptReport(envelope, await unwrapPrivateKey(wrapped, pass))).resolves.toEqual(report);
  });
});

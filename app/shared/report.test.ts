import { describe, expect, it } from 'vitest';
import {
  b64, decryptReport, encryptReport, generatePartnerKeys, makeCode, makeToken, sha256,
  unb64, unwrapPrivateKey, wrapPrivateKey, type ReportPayload,
} from './report.js';

const report: ReportPayload = {
  v: 1, synthetic: true, code: 'ABCD-EFGH', harm: [], needs: ['legal'],
  urgency: 'days', lang: 'en', contact: 'i-call', note: 'Synthetic fixture',
};

describe('confidential report crypto', () => {
  it('encrypts independently each time and only the intended partner can decrypt it', async () => {
    const intended = await generatePartnerKeys();
    const other = await generatePartnerKeys();
    const envelope = await encryptReport(report, intended.publicJwk);
    const second = await encryptReport(report, intended.publicJwk);

    expect(envelope.epk).not.toHaveProperty('d');
    expect(envelope.epk).not.toEqual(second.epk);
    expect(JSON.stringify(envelope)).not.toContain(report.note);
    await expect(decryptReport(envelope, intended.privateJwk)).resolves.toEqual(report);
    await expect(decryptReport(envelope, other.privateJwk)).rejects.toThrow();
  });

  it('rejects ciphertext that has changed', async () => {
    const partner = await generatePartnerKeys();
    const envelope = await encryptReport(report, partner.publicJwk);
    const bytes = unb64(envelope.ct);
    bytes[0] ^= 1;
    await expect(decryptReport({ ...envelope, ct: b64(bytes) }, partner.privateJwk)).rejects.toThrow();
  });

  it('unwraps a partner key only with the correct passphrase', async () => {
    const partner = await generatePartnerKeys();
    const wrapped = await wrapPrivateKey(partner.privateJwk, 'synthetic test passphrase');
    expect(wrapped.iterations).toBe(200_000);
    await expect(unwrapPrivateKey(wrapped, 'synthetic test passphrase')).resolves.toEqual(partner.privateJwk);
    await expect(unwrapPrivateKey(wrapped, 'incorrect passphrase')).rejects.toThrow();
  });

  it('uses readable references and 16-byte random status tokens', async () => {
    expect(makeCode()).toMatch(/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
    const token = makeToken();
    expect(unb64(token)).toHaveLength(16);
    expect(await sha256('abc')).toBe('ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=');
  });
});

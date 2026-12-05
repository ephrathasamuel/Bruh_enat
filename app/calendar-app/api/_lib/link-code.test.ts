import { describe, expect, it } from 'vitest';
import { makeLinkCode, readLinkCode, readTelegramLink } from './link-code.js';

const secret = 'fictional telegram link secret used only in tests';

describe('Telegram contact links', () => {
  it('authenticates the private chat and issues a different ID for each pairing', async () => {
    const first = await makeLinkCode(101, secret);
    const second = await makeLinkCode(101, secret);
    expect(first).toMatch(/^T1-[0-9A-HJKMNP-TV-Z]{64}$/);
    expect(readTelegramLink(first, secret)?.id).not.toBe(readTelegramLink(second, secret)?.id);
    await expect(readLinkCode(' ' + first.toLowerCase().replace('-', ' - ') + ' ', secret)).resolves.toBe(101);
  });

  it('rejects tampering, wrong secrets, unsupported chat IDs and expired links', async () => {
    const now = 1_700_000_000_000;
    const code = await makeLinkCode(999, secret, now);
    const changed = code.slice(0, -1) + (code.endsWith('0') ? '1' : '0');
    expect(readTelegramLink(changed, secret, now)).toBeNull();
    expect(readTelegramLink(code, secret + 'wrong', now)).toBeNull();
    expect(readTelegramLink('junk', secret, now)).toBeNull();
    expect(readTelegramLink(code, secret, now + 30 * 86_400_000)).toBeNull();
    await expect(makeLinkCode(-100, secret, now)).rejects.toThrow('Private chats only');
  });
});

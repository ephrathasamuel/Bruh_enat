import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const prefix = 'T1';
const associatedData = Buffer.from('ye-enat:telegram-link:v1');
const linkLifetimeMs = 30 * 86_400_000;
const nonceBytes = 12;
const plaintextBytes = 12;
const tagBytes = 16;
const encodedLength = (nonceBytes + plaintextBytes + tagBytes) * 8 / 5;

export interface TelegramLink {
  chatId: number;
  id: string;
  expiresAt: number;
}

function linkKey(secret: string): Buffer {
  if (Buffer.byteLength(secret, 'utf8') < 32) throw new Error('Telegram link secret is unavailable');
  return createHash('sha256').update(associatedData).update('\0').update(secret).digest();
}

function encode(bytes: Buffer): string {
  let output = '';
  let carry = 0;
  let bits = 0;
  for (const byte of bytes) {
    carry = (carry << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      output += alphabet[(carry >> bits) & 31];
    }
  }
  return output;
}

function decode(value: string): Buffer | null {
  const bytes: number[] = [];
  let carry = 0;
  let bits = 0;
  for (const character of value) {
    const digit = alphabet.indexOf(character);
    if (digit === -1) return null;
    carry = (carry << 5) | digit;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((carry >> bits) & 255);
    }
  }
  return Buffer.from(bytes);
}

export async function makeLinkCode(chatId: number, secret: string, now = Date.now()): Promise<string> {
  if (!Number.isSafeInteger(chatId) || chatId <= 0) throw new Error('Private chats only');
  const nonce = randomBytes(nonceBytes);
  const plaintext = Buffer.alloc(plaintextBytes);
  plaintext.writeBigUInt64BE(BigInt(chatId));
  plaintext.writeUInt32BE(Math.floor((now + linkLifetimeMs) / 1000), 8);
  const cipher = createCipheriv('aes-256-gcm', linkKey(secret), nonce);
  cipher.setAAD(associatedData);
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return prefix + '-' + encode(Buffer.concat([nonce, encrypted, cipher.getAuthTag()]));
}

export function readTelegramLink(code: string, secret: string, now = Date.now(), allowExpired = false): TelegramLink | null {
  if (code.length > 128) return null;
  const normalized = code.toUpperCase().replace(/[\s-]/g, '');
  if (!normalized.startsWith(prefix) || normalized.length !== prefix.length + encodedLength) return null;
  const packed = decode(normalized.slice(prefix.length));
  if (!packed) return null;
  const nonce = packed.subarray(0, nonceBytes);
  try {
    const cipher = createDecipheriv('aes-256-gcm', linkKey(secret), nonce);
    cipher.setAAD(associatedData);
    cipher.setAuthTag(packed.subarray(-tagBytes));
    const decrypted = Buffer.concat([cipher.update(packed.subarray(nonceBytes, -tagBytes)), cipher.final()]);
    const chatId = Number(decrypted.readBigUInt64BE());
    const expiresAt = decrypted.readUInt32BE(8) * 1000;
    if (!Number.isSafeInteger(chatId) || chatId <= 0 || (!allowExpired && expiresAt <= now)) return null;
    return { chatId, id: nonce.toString('hex'), expiresAt };
  } catch {
    return null;
  }
}

export async function readLinkCode(code: string, secret: string): Promise<number | null> {
  return readTelegramLink(code, secret)?.chatId ?? null;
}

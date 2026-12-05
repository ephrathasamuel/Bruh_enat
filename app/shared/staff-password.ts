import { pbkdf2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

export const STAFF_PASSWORD_ITERATIONS = 600_000;
const derive = promisify(pbkdf2);
const saltBytes = 16;
const hashBytes = 32;
const record = /^pbkdf2-sha256\$600000\$([0-9a-f]{32})\$([0-9a-f]{64})$/;
const dummySalt = Buffer.alloc(saltBytes);
const dummyHash = Buffer.alloc(hashBytes);

function digest(pass: string, salt: Buffer) {
  return derive(pass, salt, STAFF_PASSWORD_ITERATIONS, hashBytes, 'sha256');
}

export async function hashStaffPassword(pass: string): Promise<string> {
  const salt = randomBytes(saltBytes);
  const hash = await digest(pass, salt);
  return ['pbkdf2-sha256', STAFF_PASSWORD_ITERATIONS, salt.toString('hex'), hash.toString('hex')].join('$');
}

export async function verifyStaffPassword(pass: string, encoded?: string): Promise<boolean> {
  const match = encoded && record.exec(encoded);
  const salt = match ? Buffer.from(match[1], 'hex') : dummySalt;
  const expected = match ? Buffer.from(match[2], 'hex') : dummyHash;
  const matches = timingSafeEqual(await digest(pass, salt), expected);
  return Boolean(match) && matches;
}

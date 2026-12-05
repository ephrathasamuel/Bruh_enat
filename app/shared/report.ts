import type { Lang, NeedArea } from './types.js';

export type HarmType = 'physical' | 'sexual' | 'emotional' | 'economic' | 'online' | 'practice' | 'other' | 'unsaid';
export type AgeRange = 'u18' | '18-29' | '30-44' | '45+';
export type Urgency = 'now' | 'days' | 'later';
export type ContactRule = 'i-call' | 'safe-number' | 'in-person';

export interface ReportPayload {
  v: 1;
  synthetic: true;
  code: string;
  harm: HarmType[];
  needs: NeedArea[];
  ageRange?: AgeRange;
  safeAdult?: true;
  urgency: Urgency;
  lang: Lang;
  contact: ContactRule;
  safeNumber?: string;
  safeTime?: string;
  note?: string;
  log?: { at: number; types: string[]; text?: string }[];
}

export interface Envelope {
  v: 1;
  epk: JsonWebKey;
  salt: string;
  iv: string;
  ct: string;
}

export type ReportState = 'sent' | 'seen' | 'accepted' | 'declined' | 'done' | 'withdrawn' | 'expired';
export type CaseState = ReportState | 'in-progress' | 'referred';
export interface StatusAnswer {
  state: CaseState;
  reason?: DeclineReason;
  steps?: CaseState[];
  referral?: { to: string; steps: CaseState[] };
}
export type DeclineReason = 'full' | 'not-right' | 'outside-area';

export interface WrappedKey {
  salt: string;
  iv: string;
  ct: string;
  iterations: number;
}

const curve = { name: 'ECDH', namedCurve: 'P-256' };
const cipher = { name: 'AES-GCM', length: 256 };
const encode = new TextEncoder();
const decode = new TextDecoder();
const reportInfo = encode.encode('ye-enat-report-v1');
const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function randomBytes(size: number) {
  return crypto.getRandomValues(new Uint8Array(size));
}

export function b64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function unb64(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

export async function generatePartnerKeys(): Promise<{ publicJwk: JsonWebKey; privateJwk: JsonWebKey }> {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(curve, true, ['deriveBits']);
  return {
    publicJwk: await crypto.subtle.exportKey('jwk', publicKey),
    privateJwk: await crypto.subtle.exportKey('jwk', privateKey),
  };
}

async function deriveReportKey(
  privateKey: CryptoKey,
  publicJwk: JsonWebKey,
  salt: Uint8Array<ArrayBuffer>,
  usage: 'encrypt' | 'decrypt',
): Promise<CryptoKey> {
  const publicKey = await crypto.subtle.importKey('jwk', publicJwk, curve, false, []);
  const sharedSecret = await crypto.subtle.deriveBits({ name: 'ECDH', public: publicKey }, privateKey, 256);
  const material = await crypto.subtle.importKey('raw', sharedSecret, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt, info: reportInfo },
    material, cipher, false, [usage],
  );
}

export async function encryptReport(payload: ReportPayload, partnerPublicJwk: JsonWebKey): Promise<Envelope> {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(curve, true, ['deriveBits']);
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveReportKey(privateKey, partnerPublicJwk, salt, 'encrypt');
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encode.encode(JSON.stringify(payload)));
  const { kty, crv, x, y } = await crypto.subtle.exportKey('jwk', publicKey);
  return { v: 1, epk: { kty, crv, x, y }, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ciphertext)) };
}

export async function decryptReport(env: Envelope, partnerPrivateJwk: JsonWebKey): Promise<ReportPayload> {
  if (env.v !== 1) throw new Error('Unsupported report version');
  const privateKey = await crypto.subtle.importKey('jwk', partnerPrivateJwk, curve, false, ['deriveBits']);
  const key = await deriveReportKey(privateKey, env.epk, unb64(env.salt), 'decrypt');
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(env.iv) }, key, unb64(env.ct));
  return JSON.parse(decode.decode(plaintext)) as ReportPayload;
}

export function makeCode(): string {
  let code = '';
  const limit = 256 - (256 % alphabet.length);
  while (code.length < 8) {
    for (const byte of randomBytes(8 - code.length)) {
      if (byte < limit) code += alphabet[byte % alphabet.length];
    }
  }
  return code.slice(0, 4) + '-' + code.slice(4);
}

export const makeToken = (): string => b64(randomBytes(16));

export async function sha256(text: string): Promise<string> {
  return b64(new Uint8Array(await crypto.subtle.digest('SHA-256', encode.encode(text))));
}

async function deriveWrappingKey(
  pass: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
  usage: 'encrypt' | 'decrypt',
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', encode.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material, cipher, false, [usage],
  );
}

export async function wrapPrivateKey(privateJwk: JsonWebKey, pass: string, iterations = 200_000): Promise<WrappedKey> {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveWrappingKey(pass, salt, iterations, 'encrypt');
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encode.encode(JSON.stringify(privateJwk)));
  return { salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ciphertext)), iterations };
}

export async function unwrapPrivateKey(wrapped: WrappedKey, pass: string): Promise<JsonWebKey> {
  const key = await deriveWrappingKey(pass, unb64(wrapped.salt), wrapped.iterations, 'decrypt');
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(wrapped.iv) }, key, unb64(wrapped.ct));
  return JSON.parse(decode.decode(plaintext)) as JsonWebKey;
}

// The vault (Phase 1, CONTRACTS section 5). Three slots that always exist with the same size from the start:
// A = cover list (PIN A), B = safety space (PIN B), C = diary for the Quiet PIN (B2). A slot without a PIN is
// random bytes, so storage looks the same whether or not B or B2 exist. Every unlock tries all three slots
// (same work for right and wrong PINs). The Quiet PIN opens the diary and wipes B first, on purpose (duress).
import type { CoverData, DecoyData, SafetyData, SafetySession, Vault, VaultSession } from '../../../shared/types';
import type { KvStore } from './store';
import { createEvidenceStore, createVoiceStore } from './voice';

export const SLOT_BYTES = 64 * 1024;
const SALT = 16;
const IV = 12;
const TAG = 16;
const KEY = 32;
const WRAPPED = KEY + TAG; // 48
const HEAD = SALT + IV + WRAPPED;
const RECORD = HEAD + IV + SLOT_BYTES + TAG;
const SLOTS = { A: 'slot-a', B: 'slot-b', C: 'slot-c' } as const;
type Slot = keyof typeof SLOTS;
const ALL: Slot[] = ['A', 'B', 'C'];
const META = 'meta'; // 5 bytes: [A exists, iterations as uint32]
const MIN_ITER = 100_000;
const MAX_ITER = 600_000;

type Bytes = Uint8Array<ArrayBuffer>;
const copy = (u: Uint8Array): Bytes => new Uint8Array(u);

export function randomBytes(n: number): Bytes {
  const b = new Uint8Array(n);
  for (let i = 0; i < n; i += 65_536) crypto.getRandomValues(b.subarray(i, Math.min(n, i + 65_536)));
  return b;
}

export const emptyCover = (): CoverData => ({ version: 1, items: [], notes: [] });
export const emptySafety = (): SafetyData => ({ version: 1, lang: 'am' });
export const emptyDecoy = (): DecoyData => ({ version: 1, diary: [] });

async function kek(pin: string, salt: Bytes, iterations: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Iterations so one derivation takes about 700 ms on this device. */
export async function calibrate(): Promise<number> {
  const probe = 50_000;
  const t = performance.now();
  await kek('calibrate', randomBytes(SALT), probe);
  const ms = Math.max(1, performance.now() - t);
  return Math.min(MAX_ITER, Math.max(MIN_ITER, Math.round((probe * 700) / ms)));
}

function pad(data: unknown): Bytes {
  const json = new TextEncoder().encode(JSON.stringify(data));
  if (json.length > SLOT_BYTES - 4) throw new Error('too-large');
  const out = new Uint8Array(SLOT_BYTES);
  new DataView(out.buffer).setUint32(0, json.length);
  out.set(json, 4);
  return out;
}
function unpad<T>(b: Uint8Array): T {
  const n = new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(0);
  return JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))) as T;
}

export function createVault(store: KvStore, fixedIterations?: number): Vault {
  let ready: Promise<number> | null = null;
  const voice = createVoiceStore(store);
  const evidence = createEvidenceStore(store);
  const wipeBlocks = async () => { await voice.wipe(); await evidence.wipe(); };

  const fill = (s: Slot) => store.put(SLOTS[s], randomBytes(RECORD));
  const meta = async () => copy((await store.get(META)) ?? new Uint8Array(5));
  const setA = async (exists: boolean) => {
    const m = await meta();
    m[0] = exists ? 1 : 0;
    await store.put(META, m);
  };

  /** First use: iterations chosen once, every slot filled with random bytes of the final size. */
  function init(): Promise<number> {
    ready ??= (async () => {
      const m = await store.get(META);
      await voice.init(); // voice note and evidence blocks exist from the first open too
      await evidence.init();
      if (m && m.length === 5) return new DataView(copy(m).buffer).getUint32(1);
      const iters = fixedIterations ?? (await calibrate());
      const out = new Uint8Array(5);
      new DataView(out.buffer).setUint32(1, iters);
      for (const s of ALL) if (!(await store.get(SLOTS[s]))) await fill(s);
      await store.put(META, out);
      return iters;
    })();
    return ready;
  }

  /** Tries the PIN on one slot. Always does the full derivation. Returns the data key or null. */
  async function tryOpen(s: Slot, pin: string, iters: number): Promise<CryptoKey | null> {
    const rec = copy((await store.get(SLOTS[s])) ?? randomBytes(RECORD));
    const k = await kek(pin, rec.slice(0, SALT), iters);
    try {
      const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: rec.slice(SALT, SALT + IV) }, k, rec.slice(SALT + IV, HEAD));
      return await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
    } catch {
      return null;
    }
  }
  /** Same work for every PIN: all three slots are tried. */
  async function tryAll(pin: string): Promise<Record<Slot, CryptoKey | null>> {
    const iters = await init();
    const [A, B, C] = await Promise.all(ALL.map((s) => tryOpen(s, pin, iters)));
    return { A, B, C };
  }

  async function writeData(s: Slot, key: CryptoKey, data: unknown): Promise<void> {
    const rec = copy((await store.get(SLOTS[s]))!);
    const iv = randomBytes(IV);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, pad(data)));
    const out = new Uint8Array(RECORD);
    out.set(rec.subarray(0, HEAD), 0);
    out.set(iv, HEAD);
    out.set(ct, HEAD + IV);
    await store.put(SLOTS[s], out);
  }
  async function readData<T>(s: Slot, key: CryptoKey): Promise<T> {
    const rec = copy((await store.get(SLOTS[s]))!);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: rec.slice(HEAD, HEAD + IV) }, key, rec.slice(HEAD + IV));
    return unpad<T>(new Uint8Array(plain));
  }
  /** New PIN for a slot: new salt, new data key, fresh data. Replacing a PIN wipes that slot. */
  async function setSlot(s: Slot, pin: string, data: unknown): Promise<void> {
    const iters = await init();
    const salt = randomBytes(SALT);
    const wrapIv = randomBytes(IV);
    const raw = randomBytes(KEY);
    const wrapped = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: wrapIv }, await kek(pin, salt, iters), raw));
    const head = new Uint8Array(RECORD);
    head.set(salt, 0);
    head.set(wrapIv, SALT);
    head.set(wrapped, SALT + IV);
    await store.put(SLOTS[s], head);
    await writeData(s, await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']), data);
  }

  const coverSession = (key: CryptoKey): VaultSession => ({
    layer: 'cover',
    read: () => readData<CoverData>('A', key),
    write: (d) => writeData('A', key, d),
  });
  const safetySession = (key: CryptoKey): SafetySession => ({
    layer: 'safety',
    read: () => readData<SafetyData>('B', key),
    write: (d) => writeData('B', key, d),
    deleteAll: async () => { await fill('B'); await fill('C'); await wipeBlocks(); },
    setDuress: async (pin, diary) => {
      if (pin === null) { await fill('C'); return; }
      const hit = await tryAll(pin);
      if (hit.A || hit.B) throw new Error('pin-in-use');
      await setSlot('C', pin, diary ?? emptyDecoy());
    },
  });

  return {
    hasCoverPin: async () => { await init(); return (await meta())[0] === 1; },
    async setPin(slot, pin) {
      const hit = await tryAll(pin);
      const others: Slot[] = slot === 'A' ? ['B', 'C'] : ['A', 'C'];
      if (others.some((s) => hit[s])) throw new Error('pin-in-use');
      await setSlot(slot, pin, slot === 'A' ? emptyCover() : emptySafety());
      if (slot === 'A') await setA(true);
    },
    async unlock(pin) {
      const hit = await tryAll(pin);
      if (hit.C) {
        await fill('B'); // duress: the safety space is gone before the diary shows
        await wipeBlocks(); // and her voice notes and evidence
        const key = hit.C;
        return { layer: 'decoy', read: () => readData<DecoyData>('C', key), write: (d) => writeData('C', key, d) };
      }
      if (hit.A) return coverSession(hit.A);
      if (hit.B) return safetySession(hit.B);
      return { layer: 'none' };
    },
    async checkPin(pin) {
      const hit = await tryAll(pin);
      return !!(hit.A || hit.B || hit.C);
    },
    async openSafetyOnly(pin) {
      const hit = await tryAll(pin);
      return hit.B && !hit.C ? safetySession(hit.B) : null;
    },
    async wipeAll() {
      await init();
      for (const s of ALL) await fill(s);
      await wipeBlocks();
      await setA(false);
    },
  };
}

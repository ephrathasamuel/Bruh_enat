// Voice notes (owner decision, 5 Dec). Audio never leaves the phone. Six blocks of the same size exist from the
// first open, filled with random bytes, so storage looks the same whether or not she has any notes. A note is
// encrypted with a key that lives inside her safety data (slot B), so when B is wiped (Quiet PIN, delete
// everything) the notes cannot be read; the blocks are refilled with random bytes too.
import type { KvStore } from './store';
import { randomBytes } from './vault';

export const VOICE_BLOCKS = 6;
export const VOICE_BYTES = 192 * 1024; // about 60 s at 24 kbps
export const VOICE_MAX_MS = 60_000;
const IV = 12;
const TAG = 16;
const RECORD = IV + VOICE_BYTES + TAG;
const name = (i: number) => `vblock-${i}`;

type Bytes = Uint8Array<ArrayBuffer>;
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string): Bytes => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** A new random key for her voice notes, kept in SafetyData.voice.key. */
export const newVoiceKey = (): string => b64(randomBytes(32));

const importKey = (key: string) => crypto.subtle.importKey('raw', unb64(key), 'AES-GCM', false, ['encrypt', 'decrypt']);

export function createVoiceStore(store: KvStore) {
  const fill = (i: number) => store.put(name(i), randomBytes(RECORD));
  return {
    /** First open: every block exists with its final size. */
    async init(): Promise<void> {
      for (let i = 0; i < VOICE_BLOCKS; i++) if (!(await store.get(name(i)))) await fill(i);
    },
    /** First block not used by a note, or -1 when all six are used. */
    freeBlock(used: number[]): number {
      for (let i = 0; i < VOICE_BLOCKS; i++) if (!used.includes(i)) return i;
      return -1;
    },
    async save(key: string, block: number, audio: Uint8Array): Promise<void> {
      if (audio.length > VOICE_BYTES - 4) throw new Error('too-large');
      const plain = new Uint8Array(VOICE_BYTES);
      new DataView(plain.buffer).setUint32(0, audio.length);
      plain.set(audio, 4);
      const iv = randomBytes(IV);
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await importKey(key), plain));
      const out = new Uint8Array(RECORD);
      out.set(iv, 0);
      out.set(ct, IV);
      await store.put(name(block), out);
    },
    async load(key: string, block: number): Promise<Bytes> {
      const rec = new Uint8Array((await store.get(name(block)))!);
      const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: rec.slice(0, IV) }, await importKey(key), rec.slice(IV)));
      const n = new DataView(plain.buffer).getUint32(0);
      return plain.slice(4, 4 + n);
    },
    /** Removing one note: its block becomes random bytes again. */
    clear: (block: number) => fill(block),
    async wipe(): Promise<void> {
      for (let i = 0; i < VOICE_BLOCKS; i++) await fill(i);
    },
  };
}
export type VoiceStore = ReturnType<typeof createVoiceStore>;

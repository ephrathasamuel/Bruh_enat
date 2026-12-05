import { describe, expect, it } from 'vitest';
import { createVault } from './vault';
import { memoryStore } from './store';
import { createEvidenceStore, createVoiceStore, newVoiceKey, VOICE_BLOCKS, VOICE_BYTES } from './voice';
import type { SafetySession } from '../../../shared/types';

const ITER = 1000;
const sizes = (m: Map<string, Uint8Array>) => [...m.entries()].map(([k, v]) => `${k}:${v.length}`).sort().join(',');
const fakeAudio = (n: number) => Uint8Array.from({ length: n }, (_, i) => (i * 7) % 251); // synthetic bytes

describe('voice notes', () => {
  it('all blocks exist from the first open, same shape with or without notes', async () => {
    const one = memoryStore(); const two = memoryStore();
    await createVault(one, ITER).hasCoverPin();
    await createVault(two, ITER).hasCoverPin();
    const vs = createVoiceStore(two);
    await vs.save(newVoiceKey(), 0, fakeAudio(5000));
    expect([...one.dump().keys()].filter((k) => k.startsWith('vblock-')).length).toBe(VOICE_BLOCKS);
    expect(sizes(one.dump())).toBe(sizes(two.dump()));
  });

  it('reads back with the key, fails with another key, and is never plain', async () => {
    const s = memoryStore(); const vs = createVoiceStore(s); await vs.init();
    const key = newVoiceKey(); const audio = fakeAudio(3000);
    await vs.save(key, 2, audio);
    expect(await vs.load(key, 2)).toEqual(audio);
    await expect(vs.load(newVoiceKey(), 2)).rejects.toThrow();
    const raw = s.dump().get('vblock-2')!;
    expect(Buffer.from(raw).includes(Buffer.from(audio.subarray(0, 64)))).toBe(false);
  });

  it('refuses audio larger than a block and finds free blocks', async () => {
    const vs = createVoiceStore(memoryStore());
    await expect(vs.save(newVoiceKey(), 0, fakeAudio(VOICE_BYTES))).rejects.toThrow('too-large');
    expect(vs.freeBlock([0, 1])).toBe(2);
    expect(vs.freeBlock([0, 1, 2, 3, 4, 5])).toBe(-1);
  });

  it('Quiet PIN and delete everything make notes unreadable', async () => {
    for (const how of ['quiet', 'delete'] as const) {
      const s = memoryStore(); const v = createVault(s, ITER);
      await v.setPin('A', '1111'); await v.setPin('B', '2222');
      const b = (await v.unlock('2222')) as SafetySession;
      const key = newVoiceKey(); const vs = createVoiceStore(s);
      await vs.save(key, 0, fakeAudio(2000));
      if (how === 'quiet') { await b.setDuress('3333'); await v.unlock('3333'); } else await b.deleteAll();
      await expect(vs.load(key, 0)).rejects.toThrow(); // block refilled, even the old key cannot read it
    }
  });
});

describe('evidence blocks', () => {
  it('exist from the first open and are wiped with everything', async () => {
    const s = memoryStore(); const v = createVault(s, ITER);
    await v.setPin('A', '1111'); await v.setPin('B', '2222');
    expect([...s.dump().keys()].filter((k) => k.startsWith('eblock-')).length).toBe(8);
    const b = (await v.unlock('2222')) as SafetySession;
    const ev = createEvidenceStore(s); const key = newVoiceKey();
    await ev.save(key, 3, fakeAudio(9000));
    expect((await ev.load(key, 3)).length).toBe(9000);
    await b.deleteAll();
    await expect(ev.load(key, 3)).rejects.toThrow();
  });
});

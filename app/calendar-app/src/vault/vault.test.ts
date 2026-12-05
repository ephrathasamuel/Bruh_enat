import { describe, expect, it } from 'vitest';
import { createVault, SLOT_BYTES } from './vault';
import { memoryStore } from './store';

const ITER = 1000; // fast in tests; the app calibrates to about 700 ms
const sizes = (m: Map<string, Uint8Array>) => [...m.entries()].map(([k, v]) => `${k}:${v.length}`).sort().join(',');

describe('vault', () => {
  it('storage has the same shape before and after a safety space exists', async () => {
    const s1 = memoryStore(); const v1 = createVault(s1, ITER);
    await v1.setPin('A', '1111');
    const s2 = memoryStore(); const v2 = createVault(s2, ITER);
    await v2.setPin('A', '1111'); await v2.setPin('B', '2222');
    expect(sizes(s1.dump())).toBe(sizes(s2.dump()));
    expect(s1.dump().get('slot-b')!.length).toBeGreaterThan(SLOT_BYTES);
  });

  it('PIN A opens cover, PIN B opens safety, anything else opens nothing', async () => {
    const v = createVault(memoryStore(), ITER);
    await v.setPin('A', '1111'); await v.setPin('B', '2222');
    expect((await v.unlock('1111')).layer).toBe('cover');
    expect((await v.unlock('2222')).layer).toBe('safety');
    expect((await v.unlock('3333')).layer).toBe('none');
    expect((await v.unlock('')).layer).toBe('none');
  });

  it('a wrong PIN looks the same with or without B', async () => {
    const s1 = memoryStore(); const v1 = createVault(s1, ITER); await v1.setPin('A', '1111');
    const s2 = memoryStore(); const v2 = createVault(s2, ITER); await v2.setPin('A', '1111'); await v2.setPin('B', '2222');
    const before1 = sizes(s1.dump()); const before2 = sizes(s2.dump());
    expect(await v1.unlock('9999')).toEqual({ layer: 'none' });
    expect(await v2.unlock('9999')).toEqual({ layer: 'none' });
    expect(sizes(s1.dump())).toBe(before1);
    expect(sizes(s2.dump())).toBe(before2);
  });

  it('reads back what was written and the cover never sees safety data', async () => {
    const v = createVault(memoryStore(), ITER);
    await v.setPin('A', '1111'); await v.setPin('B', '2222');
    const b = await v.unlock('2222'); if (b.layer !== 'safety') throw new Error('no B');
    await b.write({ ...(await b.read()), lang: 'en', welcomed: true });
    const a = await v.unlock('1111'); if (a.layer !== 'cover') throw new Error('no A');
    await a.write({ version: 1, items: [{ id: 'x', text: 'bread', done: false }], notes: [] });
    expect((await (await v.unlock('2222') as typeof b).read()).welcomed).toBe(true);
    const cover = await a.read();
    expect(cover.items[0].text).toBe('bread');
    expect(JSON.stringify(cover)).not.toContain('welcomed');
  });

  it('raw bytes hold only ciphertext', async () => {
    const s = memoryStore(); const v = createVault(s, ITER);
    await v.setPin('A', '1111'); await v.setPin('B', '2222');
    const b = await v.unlock('2222'); if (b.layer !== 'safety') throw new Error('no B');
    await b.write({ ...(await b.read()), plan: { person: 'ZZSYNTHMARK' } });
    const all = [...s.dump().values()].map((u) => new TextDecoder('latin1').decode(u)).join('');
    expect(all).not.toContain('ZZSYNTHMARK');
    expect(all).not.toContain('2222');
  });

  it('same PIN for A and B refused', async () => {
    const v = createVault(memoryStore(), ITER);
    await v.setPin('A', '1111');
    await expect(v.setPin('B', '1111')).rejects.toThrow('pin-in-use');
    expect((await v.unlock('1111')).layer).toBe('cover');
  });

  it('delete everything leaves nothing that opens', async () => {
    const v = createVault(memoryStore(), ITER);
    await v.setPin('A', '1111'); await v.setPin('B', '2222');
    await v.wipeAll();
    expect((await v.unlock('1111')).layer).toBe('none');
    expect((await v.unlock('2222')).layer).toBe('none');
    expect(await v.hasCoverPin()).toBe(false);
  });
});

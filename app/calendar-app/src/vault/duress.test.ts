import { describe, expect, it } from 'vitest';
import { createVault } from './vault';
import { memoryStore } from './store';
import type { SafetySession } from '../../../shared/types';

const ITER = 1000;
const sizes = (m: Map<string, Uint8Array>) => [...m.entries()].map(([k, v]) => `${k}:${v.length}`).sort().join(',');
async function setup() {
  const s = memoryStore(); const v = createVault(s, ITER);
  await v.setPin('A', '1111'); await v.setPin('B', '2222');
  const b = (await v.unlock('2222')) as SafetySession;
  return { s, v, b };
}

describe('Quiet PIN (B2)', () => {
  it('storage shape same with or without B2', async () => {
    const one = await setup(); const two = await setup();
    await two.b.setDuress('3333', { version: 1, diary: [{ id: 'd1', at: 1, text: 'market day' }] });
    expect(sizes(one.s.dump())).toBe(sizes(two.s.dump()));
  });

  it('B2 opens the diary and wipes B (PIN B then opens nothing)', async () => {
    const { v, b } = await setup();
    await b.setDuress('3333', { version: 1, diary: [{ id: 'd1', at: 1, text: 'market day' }] });
    const d = await v.unlock('3333');
    expect(d.layer).toBe('decoy');
    if (d.layer === 'decoy') expect((await d.read()).diary[0].text).toBe('market day');
    expect((await v.unlock('2222')).layer).toBe('none');
    expect((await v.unlock('1111')).layer).toBe('cover');
  });

  it('B2 must differ from A and B', async () => {
    const { b } = await setup();
    await expect(b.setDuress('1111')).rejects.toThrow('pin-in-use');
    await expect(b.setDuress('2222')).rejects.toThrow('pin-in-use');
  });

  it('removing B2 makes it open nothing', async () => {
    const { v, b } = await setup();
    await b.setDuress('3333');
    await b.setDuress(null);
    expect((await v.unlock('3333')).layer).toBe('none');
    expect((await v.unlock('2222')).layer).toBe('safety');
  });

  it('a new A or B cannot reuse B2', async () => {
    const { v, b } = await setup();
    await b.setDuress('3333');
    await expect(v.setPin('A', '3333')).rejects.toThrow('pin-in-use');
    await expect(v.setPin('B', '3333')).rejects.toThrow('pin-in-use');
  });
});

describe('checkPin (Stop needs a PIN)', () => {
  it('any of her PINs is true, others false, and it never wipes', async () => {
    const { v, b } = await setup();
    await b.setDuress('3333');
    for (const p of ['1111', '2222', '3333']) expect(await v.checkPin(p)).toBe(true);
    expect(await v.checkPin('9999')).toBe(false);
    expect((await v.unlock('2222')).layer).toBe('safety'); // the Quiet PIN check above did not wipe B
  });
});

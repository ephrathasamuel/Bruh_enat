import { describe, expect, it } from 'vitest';
import { createVault } from './vault';
import { memoryStore } from './store';
import type { SafetySession } from '../../../shared/types';

describe('door: openSafetyOnly', () => {
  it('only PIN B opens; PIN A, the Quiet PIN and unknown PINs give nothing, and B is never wiped by a typed item', async () => {
    const v = createVault(memoryStore(), 1000);
    await v.setPin('A', '1111'); await v.setPin('B', '2222');
    const b = (await v.unlock('2222')) as SafetySession;
    await b.write({ ...(await b.read()), welcomed: true });
    await b.setDuress('3333');
    expect(await v.openSafetyOnly('1111')).toBeNull();
    expect(await v.openSafetyOnly('3333')).toBeNull();
    expect(await v.openSafetyOnly('bread')).toBeNull();
    const again = await v.openSafetyOnly('2222');
    expect(again?.layer).toBe('safety');
    expect((await again!.read()).welcomed).toBe(true);
  });
});

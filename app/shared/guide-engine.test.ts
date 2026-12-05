import { describe, expect, it } from 'vitest';
import { createWalker, validatePack } from './guide-engine.js';
import type { GuidePack } from './types.js';

const pack: GuidePack = { version: 1, start: 'q1', nodes: [
  { id: 'q1', textKey: 't.q1', choices: [{ labelKey: 't.a', next: 'end' }], cards: [] },
  { id: 'end', textKey: 't.end', choices: [], cards: ['svc.991', 'svc.7711'], urgent: true },
] };
describe('guide engine', () => {
  it('walks, steps back and keeps the path', () => {
    const w = createWalker(pack);
    expect(w.choose(0).id).toBe('end');
    expect(w.path()).toEqual(['q1', 'end']);
    expect(() => w.choose(0)).toThrow();
    expect(w.back().id).toBe('q1');
    expect(w.back().id).toBe('q1');
  });
  it('finds broken links, unknown cards, missing words', () => {
    expect(validatePack(pack, ['svc.991', 'svc.7711'], ['t.q1', 't.a', 't.end'])).toEqual([]);
    const bad = { ...pack, nodes: [{ ...pack.nodes[0], choices: [{ labelKey: 't.a', next: 'nope' }] }, { ...pack.nodes[1], cards: ['svc.x'] }] };
    expect(validatePack(bad, [], ['t.q1']).length).toBeGreaterThanOrEqual(4);
  });
});

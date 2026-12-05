// Safe next step guide engine (CONTRACTS: shared/guide-engine.ts). One engine renders every path in guide.json.
import type { GuideNode, GuidePack, GuideWalker } from './types';

/** Problems in a pack; [] means none. */
export function validatePack(pack: GuidePack, serviceIds: string[], textKeys: string[]): string[] {
  const out: string[] = [];
  const ids = new Set(pack.nodes.map((n) => n.id));
  const known = new Set(serviceIds);
  const words = new Set(textKeys);
  if (!ids.has(pack.start)) out.push(`start ${pack.start} is not a node`);
  if (ids.size !== pack.nodes.length) out.push('duplicate node id');
  for (const n of pack.nodes) {
    if (!words.has(n.textKey)) out.push(`${n.id}: no text ${n.textKey}`);
    for (const c of n.choices) {
      if (!ids.has(c.next)) out.push(`${n.id}: choice goes to unknown ${c.next}`);
      if (!words.has(c.labelKey)) out.push(`${n.id}: no text ${c.labelKey}`);
    }
    for (const c of n.cards) if (!known.has(c)) out.push(`${n.id}: unknown card ${c}`);
    if (n.urgent && (n.cards[0] !== 'svc.991' || n.cards[1] !== 'svc.7711')) out.push(`${n.id}: urgent must show svc.991 and svc.7711 first`);
  }
  return out;
}

export function createWalker(pack: GuidePack): GuideWalker {
  const byId = new Map(pack.nodes.map((n) => [n.id, n]));
  const trail = [pack.start];
  const node = (id: string): GuideNode => {
    const n = byId.get(id);
    if (!n) throw new Error(`unknown node ${id}`);
    return n;
  };
  return {
    current: () => node(trail[trail.length - 1]),
    choose(i) {
      const c = node(trail[trail.length - 1]).choices[i];
      if (!c) throw new Error('bad choice');
      trail.push(c.next);
      return node(c.next);
    },
    back() {
      if (trail.length > 1) trail.pop();
      return node(trail[trail.length - 1]);
    },
    path: () => [...trail],
  };
}

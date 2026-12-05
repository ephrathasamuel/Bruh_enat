import { describe, expect, it } from 'vitest';
import { USSD, type UssdNode } from './ussd-menu.js';

const LANGS = ['en', 'am', 'om', 'ti', 'so'] as const;
const HARSH = /\b(violence|abuse|victim|sexual|rape|attack|danger)\b/i;

function minPresses(nodes: Record<string, UssdNode>, from: string, target: string): number | null {
  if (from === target) return 0;
  const visited = new Set<string>([from]);
  const queue: { id: string; depth: number }[] = [{ id: from, depth: 0 }];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const node = nodes[cur.id];
    if (!node?.options) continue;
    for (const opt of node.options) {
      if (opt.next === target) return cur.depth + 1;
      if (!visited.has(opt.next) && nodes[opt.next]) {
        visited.add(opt.next);
        queue.push({ id: opt.next, depth: cur.depth + 1 });
      }
    }
  }
  return null;
}

describe('ussd menu', () => {
  it('all 5 languages have exactly the same node ids', () => {
    const enIds = Object.keys(USSD.en).sort();
    for (const lang of LANGS) {
      expect(Object.keys(USSD[lang]).sort(), lang).toEqual(enIds);
    }
  });

  it('every option.next exists in that language', () => {
    for (const lang of LANGS) {
      const nodes = USSD[lang];
      for (const node of Object.values(nodes)) {
        for (const opt of node.options ?? []) {
          expect(nodes[opt.next], `${lang}:${node.id}:${opt.key}->${opt.next}`).toBeDefined();
        }
      }
    }
  });

  it('every node text is 160 characters or less', () => {
    for (const lang of LANGS) {
      for (const node of Object.values(USSD[lang])) {
        expect(node.text.length, `${lang}:${node.id} (${node.text.length} chars)`).toBeLessThanOrEqual(160);
      }
    }
  });

  it('talk is reachable from root in 3 key presses or fewer', () => {
    for (const lang of LANGS) {
      const depth = minPresses(USSD[lang], 'root', 'talk');
      expect(depth, `${lang}:talk`).not.toBeNull();
      expect(depth!, `${lang}:talk`).toBeLessThanOrEqual(3);
    }
  });

  it('has at most 6 options per node', () => {
    for (const lang of LANGS) {
      for (const node of Object.values(USSD[lang])) {
        expect((node.options ?? []).length, `${lang}:${node.id}`).toBeLessThanOrEqual(6);
      }
    }
  });

  it('English texts contain no harsh words', () => {
    for (const node of Object.values(USSD.en)) {
      expect(node.text, `en:${node.id}`).not.toMatch(HARSH);
    }
  });
});

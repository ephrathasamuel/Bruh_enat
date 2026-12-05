// Learn page content checks (round 7): complete words, gentle wording, no outside link opened from the page.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import paths from '../../../../content/learn/paths.json';
import en from '../../../../content/learn/en.json';
import am from '../../../../content/learn/am.json';
import om from '../../../../content/learn/om.json';
import ti from '../../../../content/learn/ti.json';
import so from '../../../../content/learn/so.json';

const ids = (paths as { paths: { id: string; lessons: { id: string }[] }[] }).paths.flatMap((p) => p.lessons.map((l) => l.id));
const parts = ['t', 's1', 's2', 's3', 'do', 'story'];

describe('learn content', () => {
  it('every lesson has all its words in all 5 languages', () => {
    for (const table of [en, am, om, ti, so] as Record<string, string>[]) {
      const missing = ids.flatMap((id) => parts.map((p) => `L.${id}.${p}`)).filter((k) => !table[k]);
      expect(missing).toEqual([]);
    }
  });
  it('keeps the owner\'s gentle wording rule (no harsh words on her screens)', () => {
    const harsh = /sexual|violence|abuse|rape|victim|attack|danger/i;
    expect(Object.values(en).filter((v) => harsh.test(v))).toEqual([]);
    expect(Object.values(am).filter((v) => /ወሲብ|ጥቃት|ግርዛት/.test(v))).toEqual([]);
  });
  it('never opens an outside link from the Learn page (no href, no window.open)', () => {
    const src = readFileSync(new URL('./LearnPage.tsx', import.meta.url), 'utf8');
    expect(src).not.toMatch(/href=|window\.open/);
  });
});

describe('learn translations are full (owner 4 Dec)', () => {
  it('every English key, incl. explanations and extra slides, exists in am, om, ti and so', () => {
    for (const table of [am, om, ti, so] as Record<string, string>[]) {
      expect(Object.keys(en).filter((k) => !table[k])).toEqual([]);
    }
  });
});

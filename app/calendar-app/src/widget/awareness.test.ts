// Guards for the public awareness Learn widget (content in app/content/awareness).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import services from '../../../content/services.json';
import { INDEX, LANGS, TABLES, helpLines, lessonKeys, lookup, type Lang } from './content';
import { PIC_NAMES } from './icons';
import { LearnWidget } from './LearnWidget';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const UI_KEYS = Object.keys(TABLES.en).filter((k) => k.startsWith('ui.'));
const ALL_KEYS: string[] = [
  ...UI_KEYS,
  ...INDEX.topics.flatMap((t) => [`T.${t.id}.t`, `T.${t.id}.d`]),
  ...INDEX.topics.flatMap((t) => t.lessons.flatMap(lessonKeys)),
];
const textKeys = (lang: Lang) => Object.keys(TABLES[lang]).filter((k) => !k.startsWith('_'));
const allText = (lang: Lang) => textKeys(lang).map((k) => TABLES[lang][k]).join('\n');

describe('awareness structure', () => {
  it('has about 6 topics with 3 lessons each, unique ids, 3 to 4 slides and 3 picture choices', () => {
    expect(INDEX.topics.length).toBeGreaterThanOrEqual(6);
    const ids = INDEX.topics.flatMap((t) => [t.id, ...t.lessons.map((l) => l.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of INDEX.topics) {
      expect(t.lessons).toHaveLength(3);
      expect(PIC_NAMES).toContain(t.icon);
      for (const l of t.lessons) {
        expect(l.slides).toBeGreaterThanOrEqual(3);
        expect(l.slides).toBeLessThanOrEqual(4);
        expect(l.choices).toHaveLength(3);
        for (const c of l.choices) expect(PIC_NAMES).toContain(c);
      }
    }
  });

  it('includes a lesson framed for men as role models', () => {
    expect(Object.entries(TABLES.en).some(([k, v]) => /^L\.\w+\.t$/.test(k) && /\bmen\b/i.test(v) && /role model/i.test(v))).toBe(true);
  });

  it('every takeaway is a "modern ..." line', () => {
    for (const t of INDEX.topics) for (const l of t.lessons) expect(TABLES.en[`L.${l.id}.take`]).toMatch(/^A modern /);
  });

  it('language list matches the supported languages', () => {
    expect(INDEX.languages.map((l) => l.code)).toEqual([...LANGS]);
  });
});

describe('awareness words', () => {
  for (const lang of ['en', 'am'] as const) {
    it(`${lang}: every topic, lesson and screen word is present and not empty`, () => {
      for (const k of ALL_KEYS) {
        expect(TABLES[lang][k], `${lang} ${k}`).toBeTypeOf('string');
        expect(TABLES[lang][k].trim().length, `${lang} ${k}`).toBeGreaterThan(0);
      }
    });
  }

  it('en and am have exactly the same keys, with nothing extra', () => {
    expect(textKeys('am').sort()).toEqual(textKeys('en').sort());
    expect(textKeys('en').sort()).toEqual([...ALL_KEYS].sort());
  });

  for (const lang of ['om', 'ti', 'so'] as const) {
    it(`${lang}: same ids as en and marked as a draft`, () => {
      expect(textKeys(lang).sort()).toEqual(textKeys('en').sort());
      expect(TABLES[lang]._note).toBe('DRAFT, needs native check');
      for (const k of textKeys(lang)) expect(TABLES[lang][k].trim().length, `${lang} ${k}`).toBeGreaterThan(0);
    });
  }

  it('placeholders match across languages', () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const lang of LANGS) for (const k of UI_KEYS) expect(vars(TABLES[lang][k]), `${lang} ${k}`).toBe(vars(TABLES.en[k]));
  });

  it('am is written in Ethiopic script', () => {
    for (const k of ALL_KEYS) expect(TABLES.am[k], k).toMatch(/[ሀ-፿]/);
  });

  it('en uses gentle words only', () => {
    const harsh = /\b(violen\w*|abus\w*|victim\w*|sexual\w*|rap(e|ed|es|ing|ist)\b|attack\w*|danger\w*|beat(ing)?\b|kill\w*|assault\w*)/i;
    for (const k of textKeys('en')) expect(TABLES.en[k], k).not.toMatch(harsh);
  });

  it('never mentions the safety platform in any language', () => {
    const latin = /\b(pin|pins|calendar\w*|hidden|hide|report\w*|safety app|vault|disguis\w*|secret space)\b/i;
    const ethiopic = /(ፒን|ቀን መቁጠሪያ|ካላንደር|ሪፖርት|ድብቅ|ስውር|ሚስጥራዊ ቦታ)/;
    for (const lang of LANGS) {
      for (const k of textKeys(lang)) {
        expect(TABLES[lang][k], `${lang} ${k}`).not.toMatch(latin);
        expect(TABLES[lang][k], `${lang} ${k}`).not.toMatch(ethiopic);
      }
    }
    expect(JSON.stringify(INDEX)).not.toMatch(latin);
  });

  it('no dashes used as punctuation', () => {
    for (const lang of LANGS) expect(allText(lang), lang).not.toMatch(/\s[-–—]\s|[–—]/);
  });

  it('every number shown is a verified phone from services.json (ages are short numbers)', () => {
    const verified = new Set(
      (services as { phone?: string; verified: boolean }[]).filter((s) => s.verified && s.phone).map((s) => s.phone as string),
    );
    for (const lang of LANGS) {
      for (const n of allText(lang).match(/\d{3,}/g) ?? []) expect(verified.has(n), `${lang} shows ${n}`).toBe(true);
    }
    const help = helpLines();
    expect(help.map((h) => h.phone)).toEqual(['7711', '991']);
    for (const h of help) {
      expect(verified.has(h.phone)).toBe(true);
      for (const lang of LANGS) expect(TABLES[lang][`ui.help.${h.id}`], `${lang} ${h.id}`).toBeTruthy();
    }
  });

  it('marriage age line says 18 and points to 7711 for detail', () => {
    expect(TABLES.en['L.choice3.s1']).toContain('18');
    expect(TABLES.en['L.choice3.s4']).toContain('7711');
    for (const lang of LANGS) expect(TABLES[lang]['L.choice3.s1'], lang).toContain('18');
  });
});

describe('lookup', () => {
  it('fills placeholders and reports the language used', () => {
    expect(lookup('en', 'ui.progress', { d: 1, n: 3 })).toEqual({ text: '1 of 3 done', lang: 'en' });
    expect(lookup('am', 'ui.title').lang).toBe('am');
    expect(lookup('om', 'no.such.key')).toEqual({ text: 'no.such.key', lang: 'en' });
  });
});

describe('render', () => {
  for (const lang of LANGS) {
    it(`${lang}: home screen renders topics and help lines with lang attributes`, () => {
      const html = renderToStaticMarkup(createElement(LearnWidget, { initialLang: lang, theme: 'auto', embedded: false }));
      expect(html).toContain(`lang="${lang}"`);
      expect(html).toContain(TABLES[lang]['T.home.t']);
      expect(html).toContain('7711');
      expect(html).toContain('991');
      expect(html).not.toMatch(/class="(?!aw-)[^"]*"/);
    });
  }
});

describe('privacy of the widget code', () => {
  const files = ['./LearnWidget.tsx', './content.ts', './main.tsx', './icons.tsx', '../../public/learn-embed.js'];
  it('uses no storage, cookies or network calls', () => {
    for (const f of files) {
      const src = read(f);
      expect(src, f).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|console\.log/);
    }
  });

  it('embed script sandboxes the frame and checks message origin and shape', () => {
    const src = read('../../public/learn-embed.js');
    expect(src).toContain("'allow-scripts'");
    expect(src).toContain("'referrerpolicy', 'no-referrer'");
    expect(src).toContain("'loading', 'lazy'");
    expect(src).toContain('event.source !== frame.contentWindow');
    expect(src).toContain('event.origin');
    expect(src).toContain("data.type !== MSG");
    expect(src).not.toMatch(/allow-top-navigation|allow-popups|allow-forms/);
  });

  it('widget CSS uses aw- classes only', () => {
    const css = read('./widget.css');
    for (const m of css.match(/\.[a-zA-Z][\w-]*/g) ?? []) expect(m.startsWith('.aw-') || /^\.\d/.test(m), m).toBe(true);
  });
});

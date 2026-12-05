import { describe, expect, it } from 'vitest';
import en from '../../../content/en.json';
import am from '../../../content/am.json';
import om from '../../../content/om.json';
import ti from '../../../content/ti.json';
import so from '../../../content/so.json';
import { missingKeys } from './t';

const placeholders = (text: string): string[] => [...text.matchAll(/\{[^}]+\}/g)].map((match) => match[0]).sort();

// SPEC 22: every word she can see exists in Amharic, Afaan Oromoo, Tigrinya and Somali.
describe('languages', () => {
  for (const lang of ['am', 'om', 'ti', 'so'] as const) {
    it(`${lang} has every English key`, () => {
      expect(missingKeys(lang)).toEqual([]);
    });
  }

  it('main language values are not empty', () => {
    for (const [lang, pack] of Object.entries({ am, om, ti, so, en }) as [string, Record<string, string>][]) {
      const emptyKeys = Object.entries(pack).filter(([key, value]) => key && !value.trim()).map(([key]) => key);
      expect(emptyKeys, lang).toEqual([]);
    }
  });

  it('language placeholders match the English text', () => {
    for (const [lang, pack] of Object.entries({ am, om, ti, so }) as [string, Record<string, string>][]) {
      for (const [key, english] of Object.entries(en)) {
        expect(placeholders(pack[key] ?? ''), `${lang}:${key}`).toEqual(placeholders(english));
      }
    }
  });
});

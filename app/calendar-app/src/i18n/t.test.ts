import { describe, expect, it } from 'vitest';
import { missingKeys } from './t';

// SPEC 22: every word she can see exists in Amharic, Afaan Oromoo, Tigrinya and Somali.
describe('languages', () => {
  for (const lang of ['am', 'om', 'ti', 'so'] as const) {
    it(`${lang} has every English key`, () => {
      expect(missingKeys(lang)).toEqual([]);
    });
  }
});

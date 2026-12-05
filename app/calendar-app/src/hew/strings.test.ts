import { expect, it } from 'vitest';
import { hewStrings } from './strings';

it('has a value in every language for every English HEW label', () => {
  for (const lang of ['am', 'om', 'ti', 'so'] as const) {
    expect(Object.keys(hewStrings[lang]).sort()).toEqual(Object.keys(hewStrings.en).sort());
    expect(Object.values(hewStrings[lang]).every((label) => label.trim().length > 0)).toBe(true);
  }
  expect(Object.values(hewStrings.en).filter((label) => /\b(?:violence|abuse|victim|sexual|rape|attack|danger)\b/i.test(label))).toEqual([]);
});

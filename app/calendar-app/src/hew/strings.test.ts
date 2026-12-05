import { expect, it } from 'vitest';
import { hewStrings } from './strings';

it('includes an Amharic value for every English HEW label', () => {
  expect(Object.keys(hewStrings.am).sort()).toEqual(Object.keys(hewStrings.en).sort());
  expect(Object.values(hewStrings.am).every((label) => label.trim().length > 0)).toBe(true);
  expect(Object.values(hewStrings.en).filter((label) => /\b(?:violence|abuse|victim|sexual|rape|attack|danger)\b/i.test(label))).toEqual([]);
});

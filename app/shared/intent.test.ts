import { describe, expect, it } from 'vitest';
import { matchViews, normalize, VIEW_IDS, type Words } from './intent.js';
import wordsJson from '../content/assistant-words.json' with { type: 'json' };

const words = wordsJson as Words;

describe('offline keyword helper (SPEC 23 step 1)', () => {
  it('normalizes Ethiopic and Latin punctuation', () => {
    expect(normalize('  Help, NEAR me!  ')).toBe('help near me');
    expect(normalize('እርዳታ።')).toBe('እርዳታ');
  });
  it('every screen has words in all 5 languages', () => {
    for (const l of ['en', 'am', 'om', 'ti', 'so'] as const) for (const id of VIEW_IDS) expect(words[l]?.[id]?.length, `${l} ${id}`).toBeGreaterThan(0);
  });
  it('finds the right screen for everyday English', () => {
    const top = (s: string) => matchViews(s, 'en', words)[0];
    expect(top('where can I get help near me')).toBe('near');
    expect(top('I want to learn my rights')).toBe('learn');
    expect(top('I need to calm down and breathe')).toBe('breathe');
    expect(top('make a loud sound')).toBe('alarm');
    expect(top('my safety plan')).toBe('plan');
    expect(top('send a message to a service')).toBe('report');
    expect(top('call someone now')).toBe('help');
  });
  it('mixed languages still match at half weight, nonsense matches nothing', () => {
    expect(matchViews('learn', 'am', words)[0]).toBe('learn');
    expect(matchViews('zzzz qqqq', 'en', words)).toEqual([]);
    expect(matchViews('', 'en', words)).toEqual([]);
  });
  it('never more than 3 results', () => {
    expect(matchViews('help message plan learn notes sound', 'en', words).length).toBeLessThanOrEqual(3);
  });
});

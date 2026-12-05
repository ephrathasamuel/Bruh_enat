// Offline keyword helper (overnight step 7, first step of SPEC 23): she types or taps words, we match them
// against a FIXED list of screens (views registry). It only opens screens; it never writes advice (SPEC 20).
// No network, no storage, nothing logged. Words per language: content/assistant-words.json (draft, native check).
import type { Lang } from './types.js';

export const VIEW_IDS = ['home', 'breathe', 'help', 'until', 'near', 'guide', 'services', 'reporting', 'learn', 'plan', 'log',
  'report', 'mine', 'emergency', 'sms', 'alarm', 'online'] as const;
export type ViewId = (typeof VIEW_IDS)[number];
export type Words = Partial<Record<Lang, Partial<Record<ViewId, string[]>>>>;

/** Lower case, Ethiopic punctuation and Latin punctuation become spaces, spaces squeezed. */
export function normalize(s: string): string {
  return s.toLowerCase().replace(/[፡-፨.,!?;:'"()_/\\-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Score of one word list against her text: a full phrase found counts most, then shared tokens, then prefixes. */
function score(text: string, tokens: string[], words: string[]): number {
  let best = 0;
  for (const w of words) {
    const n = normalize(w);
    if (!n) continue;
    let s = 0;
    if (` ${text} `.includes(` ${n} `)) s = 3 + n.split(' ').length;
    else if (n.length >= 4 && text.includes(n)) s = 2.5;
    else {
      for (const part of n.split(' ')) {
        if (part.length < 3) continue;
        if (tokens.includes(part)) s += 1.5;
        else if (tokens.some((t) => t.length >= 3 && (part.startsWith(t) || t.startsWith(part)))) s += 1;
      }
    }
    best = Math.max(best, s);
  }
  return best;
}

/** The best screens for her words, best first (at most 3, only ones that matched). Her language counts
 *  fully; the other languages count half, so mixed typing (English words in Amharic mode) still works. */
export function matchViews(input: string, lang: Lang, words: Words): ViewId[] {
  const text = normalize(input);
  if (!text) return [];
  const tokens = text.split(' ');
  const ranked = VIEW_IDS.map((id) => {
    let s = score(text, tokens, words[lang]?.[id] ?? []);
    for (const [l, table] of Object.entries(words)) if (l !== lang) s = Math.max(s, score(text, tokens, table?.[id] ?? []) / 2);
    return { id, s };
  }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s || VIEW_IDS.indexOf(a.id) - VIEW_IDS.indexOf(b.id));
  return ranked.slice(0, 3).map((r) => r.id);
}

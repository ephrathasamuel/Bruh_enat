// t('key', vars): every visible word (rule 8). Lane C content (app/content/<lang>.json) first; lane A shell words
// (shell-words.ts) fill keys lane C has not copied yet; then English; then the key itself.
import type { Lang } from '../../../shared/types';
import { SHELL_WORDS } from './shell-words-all';

const packs = import.meta.glob<Record<string, string>>('../../../content/{am,om,ti,so,en}.json', { eager: true, import: 'default' });
const pack = (l: Lang): Record<string, string> => packs[`../../../content/${l}.json`] ?? {};

export const LANGS: [Lang, string][] = [
  ['am', 'አማርኛ'],
  ['om', 'Afaan Oromoo'],
  ['ti', 'ትግርኛ'],
  ['so', 'Af Soomaali'],
  ['en', 'English'],
];

let current: Lang = 'am';
export const getLang = (): Lang => current;
export function setLang(l: Lang): void {
  current = l;
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}

export function t(key: string, vars: Record<string, string | number> = {}): string {
  // Each language uses its own words; English fills a gap (6 Dec: om, ti, so used to fall back to Amharic).
  const text = pack(current)[key] ?? SHELL_WORDS[current]?.[key] ?? pack('en')[key] ?? SHELL_WORDS.en[key] ?? key;
  return Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), text);
}

/** Keys in English content that a language lacks (lane C test). */
export function missingKeys(lang: Lang): string[] {
  const table = pack(lang);
  return Object.keys(pack('en')).filter((key) => !table[key]);
}

// t('key'): every visible word (rule 8). Reads app/content/<lang>.json when lane C has merged it; until then and
// for missing keys it uses the lane A words in shell-words.ts. NOTE (copilot): keep this signature if you replace it.
import type { Lang } from '../../../shared/types';
import { SHELL_WORDS } from './shell-words';

const packs = import.meta.glob<Record<string, string>>('../../../content/{am,om,ti,so,en}.json', { eager: true, import: 'default' });
const pack = (l: Lang): Record<string, string> => packs[`../../../content/${l}.json`] ?? {};

let lang: Lang = 'am';
export const getLang = (): Lang => lang;
export function setLang(l: Lang): void { lang = l; document.documentElement.lang = l; }

export function t(key: string, vars: Record<string, string | number> = {}): string {
  const text = pack(lang)[key] ?? SHELL_WORDS[lang === 'en' ? 'en' : 'am'][key] ?? pack('en')[key] ?? SHELL_WORDS.en[key] ?? key;
  return Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), text);
}

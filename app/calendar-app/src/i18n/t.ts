import type { Lang } from '../../../shared/types';
import enContent from '../../../content/en.json';
import amContent from '../../../content/am.json';
import omContent from '../../../content/om.json';
import tiContent from '../../../content/ti.json';

const soContent = (Object.values(import.meta.glob('../../../content/so.json', { eager: true, import: 'default' }))[0] ?? {}) as Record<string, string>;

export const LANGS: [Lang, string][] = [
  ['am', 'አማርኛ'],
  ['om', 'Afaan Oromoo'],
  ['ti', 'ትግርኛ'],
  ['so', 'Af Soomaali'],
  ['en', 'English'],
];

const tables: Record<Lang, Record<string, string>> = {
  en: enContent as Record<string, string>,
  am: amContent as Record<string, string>,
  om: omContent as Record<string, string>,
  ti: tiContent as Record<string, string>,
  so: soContent,
};

let current: Lang = 'am';

export function setLang(lang: Lang): void {
  current = lang;
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

export function getLang(): Lang {
  return current;
}

export function t(key: string): string {
  return tables[current]?.[key] ?? tables.en?.[key] ?? key;
}

export function missingKeys(lang: Lang): string[] {
  const table = tables[lang] ?? {};
  return Object.keys(tables.en).filter((key) => !table[key]);
}

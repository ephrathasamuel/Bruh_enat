// Content for the public awareness Learn widget. All words live in app/content/awareness/*.json.
// Help lines come from app/content/services.json and only verified entries with a phone are used.
import indexJson from '../../../content/awareness/index.json';
import en from '../../../content/awareness/en.json';
import am from '../../../content/awareness/am.json';
import om from '../../../content/awareness/om.json';
import ti from '../../../content/awareness/ti.json';
import so from '../../../content/awareness/so.json';
import services from '../../../content/services.json';

export type Lang = 'en' | 'am' | 'om' | 'ti' | 'so';
export const LANGS: readonly Lang[] = ['en', 'am', 'om', 'ti', 'so'];

export interface LessonDef {
  id: string;
  slides: number;
  choices: string[];
}
export interface TopicDef {
  id: string;
  icon: string;
  lessons: LessonDef[];
}
export interface AwarenessIndex {
  languages: { code: Lang; name: string }[];
  help: string[];
  topics: TopicDef[];
}

export const INDEX = indexJson as AwarenessIndex;

export const TABLES: Record<Lang, Record<string, string>> = { en, am, om, ti, so };

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (LANGS as readonly string[]).includes(v);
}

export interface Text {
  text: string;
  lang: Lang;
}

/** Looks up a key in the chosen language, falling back to English (and says which language was used). */
export function lookup(lang: Lang, key: string, vars?: Record<string, string | number>): Text {
  let text = TABLES[lang][key];
  let used: Lang = lang;
  if (typeof text !== 'string' || text === '') {
    text = TABLES.en[key] ?? key;
    used = 'en';
  }
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
  }
  return { text, lang: used };
}

export interface HelpLine {
  id: string;
  phone: string;
}

interface ServiceEntry {
  id: string;
  phone?: string;
  verified: boolean;
}

/** Verified help lines named in index.json. Anything unverified or without a phone is dropped. */
export function helpLines(): HelpLine[] {
  const list = services as ServiceEntry[];
  const out: HelpLine[] = [];
  for (const id of INDEX.help) {
    const s = list.find((x) => x.id === id);
    if (s && s.verified && typeof s.phone === 'string' && s.phone !== '') out.push({ id, phone: s.phone });
  }
  return out;
}

/** Every text key a lesson needs, in display order. */
export function lessonKeys(l: LessonDef): string[] {
  const keys = [`L.${l.id}.t`];
  for (let i = 1; i <= l.slides; i++) keys.push(`L.${l.id}.s${i}`);
  keys.push(`L.${l.id}.take`, `L.${l.id}.q`);
  l.choices.forEach((_, i) => keys.push(`L.${l.id}.c${i + 1}`));
  return keys;
}

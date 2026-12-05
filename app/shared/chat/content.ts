import { readFile } from 'node:fs/promises';
import type { Lang } from '../types.js';
import type { ChatContent } from './retrieve.js';

const wordsByLanguage = {
  en: new URL('../../content/en.json', import.meta.url),
  am: new URL('../../content/am.json', import.meta.url),
  om: new URL('../../content/om.json', import.meta.url),
  ti: new URL('../../content/ti.json', import.meta.url),
  so: new URL('../../content/so.json', import.meta.url),
};
const lessonsByLanguage = {
  en: new URL('../../content/learn/en.json', import.meta.url),
  am: new URL('../../content/learn/am.json', import.meta.url),
  om: new URL('../../content/learn/om.json', import.meta.url),
  ti: new URL('../../content/learn/ti.json', import.meta.url),
  so: new URL('../../content/learn/so.json', import.meta.url),
};

async function json<T>(path: URL): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

export async function loadChatContent(lang: Lang): Promise<ChatContent> {
  const [words, lessons, cards, guide, services] = await Promise.all([
    json<ChatContent['words']>(wordsByLanguage[lang]),
    json<ChatContent['lessons']>(lessonsByLanguage[lang]),
    json<ChatContent['cards']>(new URL('../../content/cards.json', import.meta.url)),
    json<ChatContent['guide']>(new URL('../../content/guide.json', import.meta.url)),
    json<ChatContent['services']>(new URL('../../content/services.json', import.meta.url)),
  ]);
  if (!words || !lessons || !Array.isArray(cards) || !Array.isArray(guide?.nodes) || !Array.isArray(services)) {
    throw new Error('Chat content unavailable');
  }
  return { words, lessons, cards, guide, services };
}

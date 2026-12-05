import type { Lang } from '../types.js';
import type { ChatContent } from './retrieve.js';

// JSON is imported (not read from disk at run time), so the built server function carries its own copy of the content
// and needs no files beside it on the host (scripts/bundle-api.mjs, owner 5 Dec). Each language loads only when asked.
type Json = { default: unknown };
const asJson = <T>(load: Promise<Json>): Promise<T> => load.then((m) => m.default as T);

const wordsByLanguage: Record<Lang, () => Promise<Json>> = {
  en: () => import('../../content/en.json', { with: { type: 'json' } }),
  am: () => import('../../content/am.json', { with: { type: 'json' } }),
  om: () => import('../../content/om.json', { with: { type: 'json' } }),
  ti: () => import('../../content/ti.json', { with: { type: 'json' } }),
  so: () => import('../../content/so.json', { with: { type: 'json' } }),
};
const lessonsByLanguage: Record<Lang, () => Promise<Json>> = {
  en: () => import('../../content/learn/en.json', { with: { type: 'json' } }),
  am: () => import('../../content/learn/am.json', { with: { type: 'json' } }),
  om: () => import('../../content/learn/om.json', { with: { type: 'json' } }),
  ti: () => import('../../content/learn/ti.json', { with: { type: 'json' } }),
  so: () => import('../../content/learn/so.json', { with: { type: 'json' } }),
};

export async function loadChatContent(lang: Lang): Promise<ChatContent> {
  const [words, lessons, cards, guide, services] = await Promise.all([
    asJson<ChatContent['words']>(wordsByLanguage[lang]()),
    asJson<ChatContent['lessons']>(lessonsByLanguage[lang]()),
    asJson<ChatContent['cards']>(import('../../content/cards.json', { with: { type: 'json' } })),
    asJson<ChatContent['guide']>(import('../../content/guide.json', { with: { type: 'json' } })),
    asJson<ChatContent['services']>(import('../../content/services.json', { with: { type: 'json' } })),
  ]);
  if (!words || !lessons || !Array.isArray(cards) || !Array.isArray(guide?.nodes) || !Array.isArray(services)) {
    throw new Error('Chat content unavailable');
  }
  return { words, lessons, cards, guide, services };
}

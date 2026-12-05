import type { Lang } from '../types.js';

export interface ChatProvider {
  id: 'groq' | 'addis';
  available(): boolean;
  answer(system: string, cards: string, q: string, lang: Lang, signal: AbortSignal): Promise<string>;
}

type Env = Record<string, string | undefined>;

async function send(url: string, auth: Record<string, string>, body: unknown, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...auth },
    body: JSON.stringify(body), signal, redirect: 'error', cache: 'no-store',
  });
  if (!response.ok) throw new Error('Chat provider unavailable, status ' + response.status); // status code only, for the setup hint
  return await response.json();
}

export function createProviders(env: Env): ChatProvider[] {
  // Groq retires model names from time to time (live 6 Dec: 404). Try the owner's GROQ_MODEL first, then known
  // current ones, and move on only when the model is not found (404) or retired (400 model_decommissioned).
  const groqModels = [...new Set([env.GROQ_MODEL, 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'llama-3.1-8b-instant'].filter((m): m is string => Boolean(m)))];
  const groq: ChatProvider = {
    id: 'groq',
    available: () => Boolean(env.GROQ_API_KEY),
    async answer(system, cards, q, lang, signal) {
      let last: unknown = new Error('No Groq model');
      for (const model of groqModels) {
        try {
          const raw = await send('https://api.groq.com/openai/v1/chat/completions', { Authorization: 'Bearer ' + env.GROQ_API_KEY }, {
            model, temperature: 0.1, max_completion_tokens: 220,
            messages: [{ role: 'system', content: system }, {
              role: 'user', content: JSON.stringify({ language: lang, references: cards, question: q }),
            }],
          }, signal) as { choices?: { message?: { content?: unknown } }[] };
          const content = raw.choices?.[0]?.message?.content;
          if (typeof content !== 'string') throw new Error('Invalid provider reply');
          return content;
        } catch (e) {
          last = e;
          if (!(e instanceof Error) || !/status (404|400)$/.test(e.message)) throw e;
        }
      }
      throw last;
    },
  };
  // Addis AI answers in Amharic and Afaan Oromoo only (live 6 Dec: 400 for English). For other languages it is
  // skipped so Groq answers. The rules go inside the prompt, not in an extra field the API may refuse.
  const addisLangs = new Set<Lang>(['am', 'om']);
  const addis: ChatProvider = {
    id: 'addis',
    available: () => Boolean(env.ADDIS_API_KEY),
    async answer(system, cards, q, lang, signal) {
      if (!addisLangs.has(lang)) throw new Error('Language not offered');
      const raw = await send('https://api.addisassistant.com/api/v1/chat_generate', { 'X-API-Key': env.ADDIS_API_KEY ?? '' }, {
        target_language: lang,
        prompt: system + '\n\n' + JSON.stringify({ references: cards, question: q }),
        generation_config: { temperature: 0.1, maxOutputTokens: 220 },
      }, signal) as { response_text?: unknown; finish_reason?: string };
      if (raw.finish_reason === 'content_filter' || typeof raw.response_text !== 'string') throw new Error('Invalid provider reply');
      return raw.response_text;
    },
  };
  const choices = (env.CHAT_PROVIDERS || 'addis,groq').split(',').map((value) => value.trim());
  return [...new Set(choices)].flatMap((choice) => choice === 'addis' ? [addis] : choice === 'groq' ? [groq] : []);
}

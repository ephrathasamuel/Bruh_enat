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

// Addis AI's reply shape is not documented publicly (live 6 Dec: 200 but no response_text at the top). Accept the
// common shapes; when none fits, the error names only the top level field names (never the text) for the setup hint.
export function readAddisReply(raw: unknown): string {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const inner = (r.data && typeof r.data === 'object' ? r.data : r.result && typeof r.result === 'object' ? r.result : {}) as Record<string, any>;
  if ([r.finish_reason, inner.finish_reason].includes('content_filter')) throw new Error('Invalid provider reply: filtered');
  const found = [r.response_text, inner.response_text, r.text, inner.text, r.response, inner.response, r.answer, inner.answer,
    r.content, inner.content, r.output, inner.output, typeof r.data === 'string' ? r.data : undefined,
    r.choices?.[0]?.message?.content, inner.choices?.[0]?.message?.content, r.candidates?.[0]?.content?.parts?.[0]?.text]
    .find((v): v is string => typeof v === 'string' && v.trim().length > 0);
  if (found) return found;
  const fields = Object.keys(r).concat(Object.keys(inner).map((k) => 'data.' + k)).join(' ').slice(0, 50);
  throw new Error('Invalid provider reply, fields ' + fields);
}

// Setup hint, names and yes or no only, never a value (owner 6 Dec: "keys are in place, why is Groq not tried").
export function providerSetup(env: Env): string {
  const list = (env.CHAT_PROVIDERS || 'addis,groq (default)').replace(/[^A-Za-z0-9 ,()]/g, '');
  const near = Object.keys(env).filter((k) => /groq|addis/i.test(k) && k !== 'GROQ_API_KEY' && k !== 'ADDIS_API_KEY' && k !== 'GROQ_MODEL').join(' ');
  return 'providers ' + list + ', groq key ' + (env.GROQ_API_KEY ? 'yes' : 'no') + ', addis key ' + (env.ADDIS_API_KEY ? 'yes' : 'no') + (near ? ', other names ' + near : '');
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
      }, signal);
      return readAddisReply(raw);
    },
  };
  const choices = (env.CHAT_PROVIDERS || 'addis,groq').split(',').map((value) => value.trim());
  return [...new Set(choices)].flatMap((choice) => choice === 'addis' ? [addis] : choice === 'groq' ? [groq] : []);
}

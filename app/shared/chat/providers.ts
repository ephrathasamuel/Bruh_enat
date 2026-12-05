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
  type Obj = Record<string, unknown>;
  const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {});
  const first = (v: unknown): Obj => obj(Array.isArray(v) ? v[0] : undefined);
  const r = obj(raw);
  const inner = Object.keys(obj(r.data)).length ? obj(r.data) : obj(r.result);
  if ([r.finish_reason, inner.finish_reason].includes('content_filter')) throw new Error('Invalid provider reply: filtered');
  const found = [r.response_text, inner.response_text, r.text, inner.text, r.response, inner.response, r.answer, inner.answer,
    r.content, inner.content, r.output, inner.output, typeof r.data === 'string' ? r.data : undefined,
    obj(first(r.choices).message).content, obj(first(inner.choices).message).content,
    obj(first(obj(first(r.candidates).content).parts)).text]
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
      // Live 6 Dec: a reply with no text. Thinking models (gpt-oss, qwen, deepseek) can spend every token on
      // thinking, so they get short thinking and more room; an empty reply moves on to the next model.
      const tried: string[] = [];
      for (const model of groqModels) {
        const thinking = /gpt-oss|qwen|deepseek/i.test(model);
        const extra = /gpt-oss/i.test(model) ? { reasoning_effort: 'low', include_reasoning: false }
          : thinking ? { reasoning_format: 'hidden' } : {};
        try {
          const raw = await send('https://api.groq.com/openai/v1/chat/completions', { Authorization: 'Bearer ' + env.GROQ_API_KEY }, {
            model, temperature: 0.1, max_completion_tokens: thinking ? 700 : 260, ...extra,
            messages: [{ role: 'system', content: system }, {
              role: 'user', content: JSON.stringify({ language: lang, references: cards, question: q }),
            }],
          }, signal) as { choices?: { message?: { content?: unknown } }[] };
          const content = raw.choices?.[0]?.message?.content;
          if (typeof content === 'string' && content.replace(/<think>[\s\S]*?<\/think>/g, '').trim()) {
            return content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
          }
          tried.push(model + ' empty');
        } catch (e) {
          const status = e instanceof Error ? /status (\d+)$/.exec(e.message)?.[1] : undefined;
          if (status !== '404' && status !== '400') throw new Error((e instanceof Error ? e.message : 'error') + ' model ' + model);
          tried.push(model + ' ' + status);
        }
      }
      throw new Error('No Groq model answered: ' + tried.join(', '));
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

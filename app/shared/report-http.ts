import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import demoPartners from '../content/demo/partners.json' with { type: 'json' };
import { upstashKv } from './kv.js';
import { createReportStore } from './report-store.js';

const maxBody = 64_000;

function reply(body: unknown, status: number, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const reader = request.body?.getReader();
  if (!reader) return {};
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maxBody) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
  const result: unknown = JSON.parse(text + decoder.decode());
  if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('Invalid request');
  return result as Record<string, unknown>;
}

type Store = ReturnType<typeof createReportStore>;

export function reportHandler(
  method: 'GET' | 'POST', path: string,
  connect: () => Store,
  allow: (request: Request) => Promise<boolean> = async () => true,
) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== method) return reply({ error: 'method_not_allowed' }, 405, { Allow: method });

    let body: Record<string, unknown> | null = {};
    if (method === 'POST') {
      if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
        return reply({ error: 'bad_request' }, 415);
      }
      if (Number(request.headers.get('Content-Length')) > maxBody) return reply({ error: 'too_large' }, 413);
      try {
        body = await readBody(request);
      } catch {
        return reply({ error: 'bad_request' }, 400);
      }
      if (!body) return reply({ error: 'too_large' }, 413);
    }

    try {
      if (!await allow(request)) return reply({ error: 'rate' }, 429);
      const result = await connect().handle(method, path, body);
      return reply(result.body, result.status);
    } catch (error) {
      // Setup hint for the owner (owner 5 Dec): which step is missing, never a secret or anything she sent.
      const message = error instanceof Error ? error.message : '';
      const setup = message.includes('valid link') ? 'storage-url-invalid; check for quotes or spaces' : message.includes('keys missing') ? 'storage-keys-missing' : message.includes('https') ? 'storage-url-not-https; starts-with=' + (message.split('found ')[1] ?? '?') : 'storage-refused-or-down';
      return reply({ error: 'unavailable' }, 503, { 'X-Setup': setup });
    }
  };
}

export function reportVercelRoute(method: 'GET' | 'POST', path: string) {
  const login = path === '/api/partner/login';
  const send = path === '/api/report/send';
  const allow = login || send ? async (request: Request) => {
    const ip = request.headers.get('x-vercel-forwarded-for')?.trim();
    const secret = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!ip || !isIP(ip) || !secret) throw new Error('Rate limiting unavailable');
    const bucket = login ? 'login' : 'send';
    const digest = createHmac('sha256', secret).update('report:' + bucket + ':' + ip.toLowerCase()).digest('hex');
    const count = await upstashKv(process.env).increment('report:rate:' + bucket + ':' + digest, login ? 60 : 3600);
    return count <= (login ? 12 : 20);
  } : undefined;

  return { fetch: reportHandler(method, path, () => createReportStore(demoPartners, Date.now, upstashKv(process.env)), allow) };
}

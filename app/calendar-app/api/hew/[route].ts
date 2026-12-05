import { createHewStore } from '../../../shared/hew-store.js';

// Health extension worker routes on Vercel (/api/hew/login, logout, visit, cases). Demo rehearsal: the store is in
// memory, so it lasts while this function stays warm and is empty after a cold start. It holds only random case
// codes and follow up times, never names or report contents. A pilot would move it to Upstash like the reports.
const store = createHewStore();
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) return json(415, { error: 'bad_request' });
    const text = await request.text();
    if (text.length > 2048) return json(413, { error: 'too_large' });
    let body: unknown;
    try { body = JSON.parse(text); } catch { return json(400, { error: 'bad_request' }); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json(400, { error: 'bad_request' });
    try {
      const result = await store.handle('POST', new URL(request.url).pathname, body as Record<string, unknown>);
      return json(result.status, result.body);
    } catch {
      return json(503, { error: 'unavailable' });
    }
  },
};

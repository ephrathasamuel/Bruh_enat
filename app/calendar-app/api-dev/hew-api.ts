import type { Plugin } from 'vite';
import { createHewStore } from '../../shared/hew-store.js';

export function hewApi(): Plugin {
  return {
    name: 'hew-rehearsal',
    configureServer(server) {
      const store = createHewStore();
      server.middlewares.use(async (request, response, next) => {
        const path = (request.url ?? '').split('?')[0];
        if (!path.startsWith('/api/hew/')) return next();
        const reply = (status: number, body: unknown) => {
          response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
          response.end(JSON.stringify(body));
        };
        if (request.method !== 'POST') {
          reply(405, { error: 'method_not_allowed' });
          return;
        }
        if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] ?? '')) {
          reply(415, { error: 'bad_request' });
          return;
        }
        let text = '';
        try {
          request.setEncoding('utf8');
          for await (const chunk of request) {
            text += chunk;
            if (Buffer.byteLength(text) > 2048) {
              reply(413, { error: 'too_large' });
              return;
            }
          }
          const body = JSON.parse(text) as unknown;
          if (!body || typeof body !== 'object' || Array.isArray(body)) {
            reply(400, { error: 'bad_request' });
            return;
          }
          const result = await store.handle(request.method, path, body as Record<string, unknown>);
          reply(result.status, result.body);
        } catch (error) {
          if (!response.headersSent) reply(error instanceof SyntaxError ? 400 : 503, { error: 'unavailable' });
        }
      });
    },
  };
}

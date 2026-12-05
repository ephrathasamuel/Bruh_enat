/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { registerApi } from './api-dev/register-api.js';
import { hewApi } from './api-dev/hew-api.js';
import { createReportStore, type PartnerEntry } from '../shared/report-store.js';

function reportApi(): Plugin {
  return {
    name: 'report-api',
    configureServer(server) {
      const fixtures = new URL('../content/demo/partners.json', import.meta.url);
      const partners = JSON.parse(readFileSync(fixtures, 'utf8')) as PartnerEntry[];
      const store = createReportStore(partners);
      server.middlewares.use(async (request, response, next) => {
        const path = (request.url ?? '').split('?')[0];
        if (!path.startsWith('/api/report/') && !path.startsWith('/api/partner/')) return next();
        const reply = (status: number, body: unknown) => {
          response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
          response.end(JSON.stringify(body));
        };
        let raw = '';
        try {
          request.setEncoding('utf8');
          for await (const chunk of request) {
            raw += chunk;
            if (Buffer.byteLength(raw) > 64_000) {
              reply(413, { error: 'too_large' });
              return;
            }
          }
          const parsed: unknown = raw ? JSON.parse(raw) : {};
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            reply(400, { error: 'bad_request' });
            return;
          }
          const result = await store.handle(request.method ?? 'GET', path, parsed as Record<string, unknown>);
          reply(result.status, result.body);
        } catch (error) {
          if (!response.headersSent) {
            reply(error instanceof SyntaxError ? 400 : 500, { error: 'request_failed' });
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), reportApi(), registerApi(), hewApi()],
  build: {
    target: 'es2020',
    rollupOptions: {
      input: { main: 'index.html', partner: 'partner.html', ussd: 'ussd.html', learn: 'learn-widget.html', hew: 'hew.html', register: 'register.html', guide: 'guide.html' },
    },
  },
  server: { fs: { allow: ['..'] } }, // the app reads ../shared and ../content
  test: {
    environment: 'node',
    testTimeout: 30_000, // staff passwords use 600k PBKDF2 rounds; slow under parallel load
    dir: '..', // tests in calendar-app and in shared/
    include: ['calendar-app/src/**/*.test.ts', 'calendar-app/src/**/*.test.tsx', 'calendar-app/server/**/*.test.ts', 'shared/**/*.test.ts'],
    exclude: ['**/node_modules/**'],
    passWithNoTests: true,
  },
});

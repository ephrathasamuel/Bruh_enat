import { describe, expect, it } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import partner from './partner/[route].js';
import report from './report/[route].js';

// Vercel Hobby allows 12 functions per deployment; every built file in api/ is one function (see scripts/bundle-api.mjs).
const functions = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const full = join(dir, name);
  if (statSync(full).isDirectory()) return name.startsWith('_') ? [] : functions(full);
  return name.endsWith('.js') && !name.startsWith('_') ? [full] : [];
});

describe('merged api routes', () => {
  it('stays within the Hobby function limit', () => {
    expect(functions(join(__dirname, '..', 'api')).length).toBeLessThanOrEqual(12);
  });
  it('sends each path to its own handler', async () => {
    expect((await partner.fetch(new Request('https://d.test/api/partner/list', { method: 'POST' }))).status).toBe(405);
    expect((await partner.fetch(new Request('https://d.test/api/partner/login'))).status).toBe(405);
    expect((await report.fetch(new Request('https://d.test/api/report/send'))).status).toBe(405);
    expect((await partner.fetch(new Request('https://d.test/api/partner/nope'))).status).toBe(404);
    expect((await report.fetch(new Request('https://d.test/api/report/nope', { method: 'POST' }))).status).toBe(404);
  });
});

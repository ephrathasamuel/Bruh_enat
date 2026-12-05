import { describe, expect, it } from 'vitest';
import route from './registry/[...route]';

// Demo admin (public on purpose, fictional): admin / admin-demo.
const post = (path: string, body: unknown) => route.fetch(new Request('https://d.test/api/registry/' + path, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));

describe('registry route on Vercel', () => {
  it('lists approved sample places and lets the demo admin sign in', async () => {
    const places = await (await route.fetch(new Request('https://d.test/api/registry/places?region=addis-ababa'))).json() as { places: { name: string }[] };
    expect(places.places.some((p) => p.name.includes('SYNTHETIC'))).toBe(true);
    expect((await post('admin/login', { user: 'admin', pass: 'admin-demo' })).status).toBe(200);
    expect((await post('admin/login', { user: 'admin', pass: 'wrong' })).status).not.toBe(200);
  });
});

import { describe, expect, it } from 'vitest';
import route from './hew/[route].js';

// Demo worker account (public on purpose, fictional): hew.demo01 / hew-demo-01.
const call = (path: string, body: unknown, type = 'application/json') =>
  route.fetch(new Request('https://demo.test/api/hew/' + path, { method: 'POST', headers: { 'Content-Type': type }, body: JSON.stringify(body) }));

describe('HEW route on Vercel', () => {
  it('signs in, records a visit and lists it', async () => {
    const login = await call('login', { workerId: 'hew.demo01', pass: 'hew-demo-01' });
    expect(login.status).toBe(200);
    const { token } = await login.json() as { token: string };
    const visit = await call('visit', { session: token, privateRoom: true, urgent: true, choice: 'keep-code' });
    expect(visit.status).toBe(201);
    const cases = await (await call('cases', { session: token })).json() as unknown[];
    expect(cases.length).toBe(1);
  }, 30_000);

  it('refuses a wrong pass, other methods and non JSON', async () => {
    expect((await call('login', { workerId: 'hew.demo01', pass: 'nope' })).status).toBe(401);
    expect((await route.fetch(new Request('https://demo.test/api/hew/cases'))).status).toBe(405);
    expect((await call('login', {}, 'text/plain')).status).toBe(415);
  }, 30_000);
});

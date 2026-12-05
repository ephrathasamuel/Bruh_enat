import { describe, expect, it } from 'vitest';
import { careClock, HEW_DAY_MS, hewFollowUp, orderNeeds } from './hew.js';
import { createHewStore, HEW_SESSION_MS } from './hew-store.js';

describe('HEW rehearsal', () => {
  it('maps example care timing and follow-up boundaries', () => {
    expect([null, 0, 72, 72.01, 120, 120.01].map(careClock))
      .toEqual(['unknown', 'within72', 'within72', 'within120', 'within120', 'later']);
    expect(hewFollowUp(0, true)).toBe(HEW_DAY_MS);
    expect(hewFollowUp(0, false)).toBe(3 * HEW_DAY_MS);
    expect(orderNeeds(['safety', 'legal', 'health', 'health'])).toEqual(['health', 'legal', 'safety']);
  });

  it('requires a private room, stores only a code and follow-up, and isolates workers', async () => {
    let clock = 1_700_000_000_000;
    const store = createHewStore(() => clock, [
      { id: 'hew.demo01', pass: 'hew-demo-01' },
      { id: 'hew.demo02', pass: 'hew-demo-02' },
    ]);
    const post = (route: string, body: Record<string, unknown> = {}) => store.handle('POST', '/api/hew/' + route, body);
    async function login(workerId: string, pass: string) {
      const response = await post('login', { workerId, pass });
      expect(response.status).toBe(200);
      return (response.body as { token: string }).token;
    }

    expect((await post('cases')).status).toBe(401);
    const [session, other] = await Promise.all([login('hew.demo01', 'hew-demo-01'), login('hew.demo02', 'hew-demo-02')]);
    const selected = { session, urgent: true, choice: 'conversation-concept' };
    expect((await post('visit', { ...selected, privateRoom: false })).status).toBe(400);
    expect((await post('visit', { ...selected, privateRoom: true, name: 'Fictional unexpected field' })).status).toBe(400);
    const created = await post('visit', { ...selected, privateRoom: true });
    expect(created.status).toBe(201);
    expect(created.body).toEqual({
      code: expect.stringMatching(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/),
      followUpAt: clock + HEW_DAY_MS,
      choice: 'conversation-concept',
    });
    expect((await post('cases', { session })).body).toEqual([created.body]);
    expect((await post('cases', { session: other })).body).toEqual([]);
    expect((await post('logout', { session })).status).toBe(200);
    expect((await post('cases', { session })).status).toBe(401);
    clock += HEW_SESSION_MS;
    expect((await post('cases', { session: other })).status).toBe(401);
  });
});

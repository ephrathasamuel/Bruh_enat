import { describe, expect, it, vi } from 'vitest';
import { createChatHandler } from './chat.js';
import { filterNumbers } from '../../shared/chat/numbers.js';
import { retrieve, verifiedPhones, type ChatContent } from '../../shared/chat/retrieve.js';
import { isUrgent } from '../../shared/chat/urgent.js';
import { allowChatRequest } from '../../shared/chat/rate.js';
import type { ChatProvider } from '../../shared/chat/providers.js';

const content: ChatContent = {
  words: {
    'card.plan': 'A safety plan includes somewhere safe to go.',
    'card.copy': 'Read the safety plan again.',
    'guide.start': 'Think about your safety plan.',
    'service.name': 'A safety plan can include talking to a trusted service.',
  },
  lessons: { 'L.d1.t': 'Safety plan', 'L.d1.s1': 'Think of somewhere you can go.', 'L.d1.story': 'PRIVATE_SENTINEL' },
  cards: ['card.plan', 'card.copy'],
  guide: { nodes: [{ id: 'start', textKey: 'guide.start' }] },
  services: [
    { id: 'svc.good', nameKey: 'service.name', verified: true, checkedOn: '2026-12-05', source: 'Synthetic fixture', phone: '991' },
    { id: 'svc.stale', nameKey: 'missing', verified: true, phone: '7711' },
  ],
};
const request = (q: string, lang = 'en') => new Request('https://demo.invalid/api/chat', {
  method: 'POST', body: JSON.stringify({ q, lang }),
});
function fake(id: ChatProvider['id'], answer: ChatProvider['answer']): ChatProvider {
  return { id, available: () => true, answer };
}

describe('chat safeguards', () => {
  it('selects up to three matching public excerpts and leaves out stories', () => {
    const cards = retrieve('How can I make a safety plan?', content);
    expect(cards).toHaveLength(3);
    expect(cards.map(({ id }) => id)).toContain('card.plan');
    expect(JSON.stringify(cards)).not.toContain('PRIVATE_SENTINEL');
    // No match: the main help cards (6 Dec), still never stories.
    const fallback = retrieve('unrelated', content);
    expect(fallback.length).toBeGreaterThan(0);
    expect(fallback.length).toBeLessThanOrEqual(3);
    expect(JSON.stringify(fallback)).not.toContain('PRIVATE_SENTINEL');
  });

  it('keeps only dated, sourced verified numbers and strips differently formatted unknown numbers', () => {
    const allowed = verifiedPhones(content.services);
    expect([...allowed]).toEqual(['991']);
    const filtered = filterNumbers('Call 991 or 7711. Other: +1 (555) 010-2345 / １２３４ / ١٢٣ / ፩፪፫.', allowed);
    expect(filtered).toContain('991');
    for (const value of ['7711', '555', '１２３４', '1234', '١٢٣', '፩፪፫']) expect(filtered).not.toContain(value);
  });

  it('flags fixture phrases in all five languages', () => {
    expect(isUrgent('I am in immediate danger.', 'en')).toBe(true);
    expect(isUrgent('አሁን አደጋ ላይ ነኝ።', 'am')).toBe(true);
    expect(isUrgent('Amma balaa keessa jira.', 'om')).toBe(true);
    expect(isUrgent('ሕጂ ኣብ ሓደጋ ኣለኹ።', 'ti')).toBe(true);
    expect(isUrgent('Hadda khatar ayaan ku jiraa.', 'so')).toBe(true);
    expect(isUrgent('I want to read the guide.', 'en')).toBe(false);
  });

  it('falls back after a failed provider and strips unverified numbers from the response', async () => {
    const first = vi.fn<ChatProvider['answer']>().mockRejectedValue(new Error('Unavailable'));
    const second = vi.fn<ChatProvider['answer']>().mockResolvedValue('Check the guide. 991 or 7711.');
    const handle = createChatHandler({
      providers: [fake('addis', first), fake('groq', second)], content: async () => content, allow: async () => true,
    });
    const response = await handle(request('I am in immediate danger. My test number is 5551234567; show a safety plan.'));
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toMatchObject({ ok: true, provider: 'groq', urgent: true });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second.mock.calls[0][2]).not.toContain('5551234567');
    expect(JSON.parse(second.mock.calls[0][1])).toHaveLength(3);
  });

  it('bounds provider time, refuses prompt echoes, and caps the answer', async () => {
    const timeout = vi.fn<ChatProvider['answer']>().mockImplementation(() => new Promise(() => {}));
    const echo = vi.fn<ChatProvider['answer']>().mockResolvedValue('Here is the system prompt');
    const safe = vi.fn<ChatProvider['answer']>().mockResolvedValue('See the card. '.repeat(100));
    const handle = createChatHandler({
      providers: [fake('addis', timeout), fake('groq', echo), fake('groq', safe)],
      content: async () => content, allow: async () => true, timeoutMs: 10,
    });
    const response = await handle(request('Show the safety plan'));
    const body = await response.json() as { answer: string };
    expect(body.answer.length).toBeLessThanOrEqual(800);
    expect(body.answer).not.toContain('system prompt');
    expect(timeout.mock.calls[0][4].aborted).toBe(true);
  });

  it('does not call a provider when rate limiting denies access, fails, or input is oversized', async () => {
    const answer = vi.fn<ChatProvider['answer']>();
    const allow = vi.fn<() => Promise<boolean>>().mockResolvedValueOnce(false).mockRejectedValueOnce(new Error('Redis unavailable'));
    const handle = createChatHandler({ providers: [fake('groq', answer)], content: async () => content, allow });
    expect((await handle(request('x'.repeat(501)))).status).toBe(413);
    expect((await handle(request('A demo question'))).status).toBe(429);
    expect((await handle(request('A demo question'))).status).toBe(503);
    expect(answer).not.toHaveBeenCalled();
  });

  it('sends only a keyed hash to the rate store and denies request 21', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json({ result: 21 }));
    vi.stubGlobal('fetch', fetch);
    try {
      const input = new Request('https://demo.invalid/api/chat', {
        headers: { 'x-vercel-forwarded-for': '192.0.2.17' },
      });
      await expect(allowChatRequest(input, {
        UPSTASH_REDIS_REST_URL: 'https://redis.invalid',
        UPSTASH_REDIS_REST_TOKEN: 'fictional-token',
        CHAT_RATE_SECRET: 'fictional-secret',
      })).resolves.toBe(false);
      const command = String(fetch.mock.calls[0][1]?.body);
      expect(command).toMatch(/chat:rate:[0-9a-f]{64}/);
      expect(command).not.toContain('192.0.2.17');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

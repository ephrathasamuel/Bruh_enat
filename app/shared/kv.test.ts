import { describe, expect, it, vi } from 'vitest';
import { upstashKv } from './kv.js';

const env = { UPSTASH_REDIS_REST_URL: 'https://redis.invalid', UPSTASH_REDIS_REST_TOKEN: 'fictional' };

describe('Upstash report store transport', () => {
  it('uses MGET and encodes comparisons and expiry in one EVAL request', async () => {
    const send = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ result: ['metadata', null] }))
      .mockResolvedValueOnce(Response.json({ result: 1 }));
    const kv = upstashKv(env, send);
    expect(await kv.read(['status', 'envelope'])).toEqual(['metadata', null]);
    expect(await kv.compareAndWrite(
      [{ key: 'status', value: 'metadata' }], [
        { key: 'status', value: 'withdrawn', expiresAt: 123_000 },
        { key: 'envelope', value: null },
      ],
    )).toBe(true);
    const get = JSON.parse(String(send.mock.calls[0][1]?.body));
    const update = JSON.parse(String(send.mock.calls[1][1]?.body));
    expect(get).toEqual(['MGET', 'status', 'envelope']);
    expect(update[1]).toContain('PXAT');
    expect(update.slice(2)).toEqual([3, 'status', 'status', 'envelope', 1, 'metadata', 'withdrawn', 123_000, '', 0]);
  });

  it('lists only the intended prefix over multiple cursors', async () => {
    const send = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ result: ['12', ['prefix:a']] }))
      .mockResolvedValueOnce(Response.json({ result: ['0', ['other:b', 'prefix:a', 'prefix:c']] }));
    const kv = upstashKv(env, send);
    expect(await kv.list('prefix:')).toEqual(['prefix:a', 'prefix:c']);
    expect(JSON.parse(String(send.mock.calls[1][1]?.body))).toEqual(['SCAN', '12', 'MATCH', 'prefix:*', 'COUNT', 100]);
  });
});

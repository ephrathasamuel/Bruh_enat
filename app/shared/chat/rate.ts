import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

const windowSeconds = 3600;
const increment = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";
type Env = Record<string, string | undefined>;

export async function allowChatRequest(request: Request, env: Env): Promise<boolean> {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, CHAT_RATE_SECRET: secret } = env;
  const ip = request.headers.get('x-vercel-forwarded-for')?.trim();
  if (!url || !token || !secret || !ip || !isIP(ip)) throw new Error('Rate limiting unavailable');
  const key = 'chat:rate:' + createHmac('sha256', secret).update(ip.toLowerCase()).digest('hex');
  const response = await fetch(url, {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', increment, 1, key, windowSeconds]),
    signal: AbortSignal.timeout(2500), redirect: 'error', cache: 'no-store',
  });
  if (!response.ok) throw new Error('Rate limiting unavailable');
  const { result } = await response.json() as { result?: unknown };
  if (typeof result !== 'number' || !Number.isSafeInteger(result) || result < 1) throw new Error('Invalid rate result');
  return result <= 20;
}

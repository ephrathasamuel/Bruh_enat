export type Check = { key: string; value: string | null };
export type Change = { key: string; value: string; expiresAt: number } | { key: string; value: null };

export interface Kv {
  read(keys: string[]): Promise<(string | null)[]>;
  compareAndWrite(checks: Check[], changes: Change[]): Promise<boolean>;
  list(prefix: string): Promise<string[]>;
}

export function memoryKv(now = Date.now): Kv {
  const entries = new Map<string, { value: string; expiresAt: number }>();
  function get(key: string) {
    const entry = entries.get(key);
    if (!entry) return null;
    if (entry.expiresAt > now()) return entry.value;
    entries.delete(key);
    return null;
  }
  return {
    async read(keys) { return keys.map(get); },
    async compareAndWrite(checks, changes) {
      if (checks.some(({ key, value }) => get(key) !== value)) return false;
      for (const change of changes) {
        if (change.value === null) entries.delete(change.key);
        else entries.set(change.key, change);
      }
      return true;
    },
    async list(prefix) {
      return [...entries.keys()].filter((key) => key.startsWith(prefix) && get(key) !== null);
    },
  };
}

// Check and update in a single Redis operation. Empty strings are reserved for absent values.
const compareAndWriteScript = [
  "local count = tonumber(ARGV[1])",
  "for i=1,count do",
  "  local current = redis.call('GET', KEYS[i]) or ''",
  "  if current ~= ARGV[1+i] then return 0 end",
  "end",
  "for i=count+1,#KEYS do",
  "  local offset = 2 + count + (i-count-1)*2",
  "  local value = ARGV[offset]",
  "  if value == '' then redis.call('DEL', KEYS[i])",
  "  else redis.call('SET', KEYS[i], value, 'PXAT', ARGV[offset+1]) end",
  "end",
  "return 1",
].join('\n');

const incrementScript = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";

type Env = Record<string, string | undefined>;

export function upstashKv(env: Env, send: typeof fetch = fetch): Kv & { increment(key: string, ttlSeconds: number): Promise<number> } {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Report storage keys missing');
  let scheme: string;
  try { scheme = new URL(url).protocol; } catch { throw new Error('Report storage URL is not a valid link'); }
  // only the scheme (e.g. 'rediss:') is ever reported, never the address or token
  if (scheme !== 'https:') throw new Error('Report storage URL must start with https, found ' + scheme.replace(/[^a-z:]/g, ''));

  async function command(args: (string | number)[]): Promise<unknown> {
    const response = await send(url!, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(3000),
      redirect: 'error',
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Report storage unavailable');
    const { result, error } = await response.json() as { result?: unknown; error?: unknown };
    if (error !== undefined || result === undefined) throw new Error('Report storage unavailable');
    return result;
  }

  return {
    async read(keys) {
      if (!keys.length) return [];
      const values = await command(['MGET', ...keys]);
      if (!Array.isArray(values) || values.length !== keys.length) throw new Error('Invalid report storage response');
      return values.map((value: unknown) => {
        if (value === null) return null;
        if (typeof value !== 'string') throw new Error('Invalid report storage value');
        return value;
      });
    },
    async compareAndWrite(checks, changes) {
      const keys = [...checks.map(({ key }) => key), ...changes.map(({ key }) => key)];
      const args = [
        checks.length, ...checks.map(({ value }) => value ?? ''),
        ...changes.flatMap((change) => change.value === null ? ['', 0] : [change.value, change.expiresAt]),
      ];
      const result = await command(['EVAL', compareAndWriteScript, keys.length, ...keys, ...args]);
      if (result !== 0 && result !== 1) throw new Error('Invalid report storage outcome');
      return result === 1;
    },
    async list(prefix) {
      let cursor = '0';
      const found = new Set<string>();
      do {
        const result = await command(['SCAN', cursor, 'MATCH', prefix + '*', 'COUNT', 100]);
        if (!Array.isArray(result) || typeof result[0] !== 'string' || !Array.isArray(result[1])) {
          throw new Error('Invalid report index');
        }
        cursor = result[0];
        if (!/^\d+$/.test(cursor)) throw new Error('Invalid report index cursor');
        for (const key of result[1]) {
          if (typeof key !== 'string') throw new Error('Invalid report index key');
          if (key.startsWith(prefix)) found.add(key);
        }
      } while (cursor !== '0');
      return [...found];
    },
    async increment(key, ttlSeconds) {
      const result = await command(['EVAL', incrementScript, 1, key, ttlSeconds]);
      if (typeof result !== 'number' || !Number.isSafeInteger(result) || result < 1) throw new Error('Invalid rate result');
      return result;
    },
  };
}

import { createHash } from 'node:crypto';
import { upstashKv, type Change, type Kv } from '../../shared/kv.js';
import { readTelegramLink, type TelegramLink } from './_lib/link-code.js';
import { readTelegramRequest, telegramReply, telegramSender, type TelegramResult, type TelegramSend } from './_lib/telegram-api.js';

const keyspace = 'bruh:{alert-v1}:';
const revokedKey = (id: string) => keyspace + 'revoked:' + id;
const cooldownKey = (id: string) => keyspace + 'cooldown:' + id;
const receiptKey = (id: string) => keyspace + 'receipt:' + createHash('sha256').update(id).digest('hex');
const pending = 'pending';
const cooldownMs = 120_000;
type Result = { sent: number; failed: number; unknown: number };

function codesFrom(body: Record<string, unknown>): string[] | null {
  const codes = body.codes;
  return Array.isArray(codes) && codes.length >= 1 && codes.length <= 3 &&
    codes.every((code) => typeof code === 'string' && code.length <= 128) ? codes as string[] : null;
}

function mapLink(place: unknown): string | null {
  if (typeof place !== 'string' || place.length > 100) return null;
  const coordinate = /^https:\/\/maps\.google\.com\/\?q=(-?\d{1,2}(?:\.\d{1,6})?),(-?\d{1,3}(?:\.\d{1,6})?)$/.exec(place);
  return coordinate && Math.abs(Number(coordinate[1])) <= 90 && Math.abs(Number(coordinate[2])) <= 180
    ? place : null;
}

function repeated(value: string) {
  if (value === pending) return telegramReply(202, { sent: 0, failed: 0, unknown: 0, pending: true });
  return telegramReply(200, JSON.parse(value) as Result);
}

interface AlertDependencies { storage: Kv; linkSecret: string; send: TelegramSend; now?: () => number }

async function claimDestination(storage: Kv, group: TelegramLink[], at: number): Promise<boolean> {
  const live = group.filter((link) => link.expiresAt > at);
  if (!live.length) return false;
  const states = await storage.read(live.flatMap(({ id }) => [revokedKey(id), cooldownKey(id)]));
  const eligible = live.filter((_, index) => states[index * 2] === null);
  if (!eligible.length || live.some((_, index) => states[index * 2] === null && states[index * 2 + 1] !== null)) return false;

  return storage.compareAndWrite(
    eligible.flatMap(({ id }) => [{ key: revokedKey(id), value: null }, { key: cooldownKey(id), value: null }]),
    eligible.map(({ id, expiresAt }) => ({ key: cooldownKey(id), value: '1', expiresAt: Math.min(expiresAt, at + cooldownMs) })),
  );
}

export function createAlertHandler({ storage, linkSecret, send, now = Date.now }: AlertDependencies) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== 'POST') return telegramReply(405, { error: 'method_not_allowed' }, { Allow: 'POST' });
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
      return telegramReply(415, { error: 'bad_request' });
    }
    const body = await readTelegramRequest(request, 4096);
    const codes = body && codesFrom(body);
    if (!body || !codes) return telegramReply(400, { error: 'bad_request' });

    const links = new Map<string, TelegramLink>();
    const at = now();
    let rejected = 0;
    for (const code of codes) {
      const link = readTelegramLink(code, linkSecret, at, body.action === 'revoke');
      if (link) links.set(link.id, link);
      else rejected++;
    }

    try {
      if (body.action === 'revoke') {
        if (rejected > 0) return telegramReply(400, { error: 'invalid_link' });
        const writes: Change[] = [...links.values()].filter(({ expiresAt }) => expiresAt > at).map(({ id, expiresAt }) =>
          ({ key: revokedKey(id), value: '1', expiresAt }));
        const stored = !writes.length || await storage.compareAndWrite([], writes);
        if (!stored) return telegramReply(503, { error: 'unavailable' });
        return telegramReply(200, { revoked: links.size });
      }
      if (body.action !== undefined && body.action !== 'send') return telegramReply(400, { error: 'bad_request' });
      const { id, phrase } = body;
      const place = body.place === undefined ? undefined : mapLink(body.place);
      if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{22,64}$/.test(id) ||
          typeof phrase !== 'string' || !phrase.trim() || phrase.length > 200 || /[\p{Cc}\p{Cf}]/u.test(phrase) ||
          place === null) return telegramReply(400, { error: 'bad_request' });

      const key = receiptKey(id);
      const original = (await storage.read([key]))[0];
      if (original !== null) return repeated(original);
      if (!links.size) return telegramReply(200, { sent: 0, failed: rejected, unknown: 0 });

      // Claim the intent before contacting Telegram. Even an ambiguous delivery is never sent again with this ID.
      const expiresAt = Math.max(...[...links.values()].map((link) => link.expiresAt));
      const claimed = await storage.compareAndWrite([{ key, value: null }], [{ key, value: pending, expiresAt }]);
      if (!claimed) return repeated((await storage.read([key]))[0] ?? pending);

      const message = place ? phrase.trim() + '\n' + place : phrase.trim();
      const destinations = new Map<number, TelegramLink[]>();
      for (const link of links.values()) {
        const group = destinations.get(link.chatId) ?? [];
        group.push(link);
        destinations.set(link.chatId, group);
      }
      const results = await Promise.all([...destinations].map(async ([chatId, group]): Promise<TelegramResult> => {
        try {
          if (!await claimDestination(storage, group, now())) return 'failed';
          return await send(chatId, message);
        } catch {
          return 'unknown';
        }
      }));
      const summary: Result = { sent: 0, failed: rejected, unknown: 0 };
      for (const result of results) summary[result]++;
      // Keep only aggregate delivery results. No chat IDs, phrases, location, or link codes in storage.
      await storage.compareAndWrite([{ key, value: pending }], [{ key, value: JSON.stringify(summary), expiresAt }]);
      return telegramReply(200, summary);
    } catch {
      return telegramReply(503, { error: 'unavailable' });
    }
  };
}

export async function POST(request: Request): Promise<Response> {
  if (request.method !== 'POST') return telegramReply(405, { error: 'method_not_allowed' }, { Allow: 'POST' });
  const { TELEGRAM_BOT_TOKEN, LINK_SECRET, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !LINK_SECRET || Buffer.byteLength(LINK_SECRET) < 32 || !UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
    return telegramReply(503, { error: 'not_configured' });
  }
  try {
    return await createAlertHandler({ storage: upstashKv(process.env), linkSecret: LINK_SECRET, send: telegramSender(TELEGRAM_BOT_TOKEN) })(request);
  } catch {
    return telegramReply(503, { error: 'unavailable' });
  }
}

export default { fetch: POST };

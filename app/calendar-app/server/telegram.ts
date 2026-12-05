import { createHash, timingSafeEqual } from 'node:crypto';
import { makeLinkCode } from './_lib/link-code.js';
import { readTelegramRequest, telegramReply, telegramSender, type TelegramSend } from './_lib/telegram-api.js';

const digest = (value: string) => createHash('sha256').update(value).digest();

export function createTelegramWebhook(linkSecret: string, webhookSecret: string, send: TelegramSend) {
  const expected = digest(webhookSecret);
  return async (request: Request): Promise<Response> => {
    if (request.method !== 'POST') return telegramReply(405, { error: 'method_not_allowed' }, { Allow: 'POST' });
    const supplied = request.headers.get('x-telegram-bot-api-secret-token');
    if (!supplied || supplied.length > 256 || !timingSafeEqual(digest(supplied), expected)) {
      return telegramReply(403, { error: 'forbidden' });
    }
    const body = await readTelegramRequest(request, 16_384);
    const message = body?.message as { text?: unknown; chat?: { type?: unknown; id?: unknown } } | undefined;
    const id = message?.chat?.id;
    if (message?.chat?.type !== 'private' || typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0 ||
        typeof message.text !== 'string' || !/^\/start(?:@[A-Za-z0-9_]+)?(?:\s|$)/.test(message.text)) {
      return telegramReply(200, { ok: true });
    }
    const code = await makeLinkCode(id, linkSecret);
    const result = await send(id, 'Your demo link code:\n' + code +
      '\nShare it only with the person you agreed to help. It expires in 30 days. Messages stay in Telegram history.');
    return telegramReply(result === 'failed' ? 502 : 200, { ok: result === 'sent' });
  };
}

export async function POST(request: Request): Promise<Response> {
  if (request.method !== 'POST') return telegramReply(405, { error: 'method_not_allowed' }, { Allow: 'POST' });
  const { TELEGRAM_BOT_TOKEN, LINK_SECRET, WEBHOOK_SECRET } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !LINK_SECRET || Buffer.byteLength(LINK_SECRET) < 32 || !WEBHOOK_SECRET) {
    return telegramReply(503, { error: 'not_configured' });
  }
  return createTelegramWebhook(LINK_SECRET, WEBHOOK_SECRET, telegramSender(TELEGRAM_BOT_TOKEN))(request);
}

export default { fetch: POST };

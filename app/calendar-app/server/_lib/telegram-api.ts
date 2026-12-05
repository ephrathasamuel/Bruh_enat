export type TelegramResult = 'sent' | 'failed' | 'unknown';
export type TelegramSend = (chatId: number, message: string) => Promise<TelegramResult>;

export function telegramSender(token: string, send: typeof fetch = fetch): TelegramSend {
  return async (chatId, message) => {
    try {
      if (!/^\d+:[A-Za-z0-9_-]+$/.test(token)) return 'unknown';
      const response = await send('https://api.telegram.org/bot' + token + '/sendMessage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: message, link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(6000),
        redirect: 'error',
        cache: 'no-store',
      });
      const reply = await response.json() as { ok?: boolean };
      if (response.ok && reply.ok === true) return 'sent';
      if (reply.ok === false && response.status < 500) return 'failed';
      return 'unknown';
    } catch {
      return 'unknown';
    }
  };
}

export async function readTelegramRequest(request: Request, limit: number): Promise<Record<string, unknown> | null> {
  const reader = request.body?.getReader();
  if (!reader || Number(request.headers.get('Content-Length')) > limit) return null;
  let size = 0;
  let content = '';
  const decoder = new TextDecoder();
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > limit) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      content += decoder.decode(chunk.value, { stream: true });
    }
    const body: unknown = JSON.parse(content + decoder.decode());
    return body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function telegramReply(status: number, body: unknown, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

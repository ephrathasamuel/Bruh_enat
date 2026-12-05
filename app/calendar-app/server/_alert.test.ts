import { describe, expect, it, vi } from 'vitest';
import { memoryKv } from '../../shared/kv.js';
import { createAlertHandler } from './alert.js';
import { makeLinkCode } from './_lib/link-code.js';
import { telegramSender, type TelegramSend } from './_lib/telegram-api.js';
import { createTelegramWebhook } from './telegram.js';

const secret = 'fictional telegram link secret used only in tests';
const id = 'fictional-alert-0123456789';
const id2 = 'fictional-alert-9876543210';

function request(body: unknown, webhookSecret?: string) {
  return new Request('https://demo.invalid', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(webhookSecret && { 'x-telegram-bot-api-secret-token': webhookSecret }) },
    body: JSON.stringify(body),
  });
}

describe('Telegram alert routes', () => {
  it('claims one intent before calling Telegram and returns the same result on retry', async () => {
    const storage = memoryKv();
    const code = await makeLinkCode(101, secret);
    let started!: () => void;
    let complete!: (result: 'sent') => void;
    const firstCall = new Promise<void>((resolve) => { started = resolve; });
    const completion = new Promise<'sent'>((resolve) => { complete = resolve; });
    const send = vi.fn<TelegramSend>().mockImplementation(async () => { started(); return completion; });
    const first = createAlertHandler({ storage, send, linkSecret: secret });
    const second = createAlertHandler({ storage, send, linkSecret: secret });
    const body = { id, codes: [code], phrase: 'Fictional phrase' };
    const response = first(request(body));
    await firstCall;
    expect((await second(request(body))).status).toBe(202);
    complete('sent');
    expect(await (await response).json()).toEqual({ sent: 1, failed: 0, unknown: 0 });
    expect(await (await second(request(body))).json()).toEqual({ sent: 1, failed: 0, unknown: 0 });
    expect(send).toHaveBeenCalledTimes(1);
    const stored = JSON.stringify(await storage.read(await storage.list('')));
    expect(stored).not.toContain('Fictional phrase');
    expect(stored).not.toContain(code);
  });

  it('revokes one pairing, keeps the other, and allows linking again', async () => {
    const storage = memoryKv();
    const [old, other, relinked] = await Promise.all([makeLinkCode(101, secret), makeLinkCode(202, secret), makeLinkCode(101, secret)]);
    const send = vi.fn<TelegramSend>().mockResolvedValue('sent');
    const handle = createAlertHandler({ storage, send, linkSecret: secret });
    expect(await (await handle(request({ action: 'revoke', codes: [old] }))).json()).toEqual({ revoked: 1 });
    expect(await (await handle(request({ id, codes: [old, other], phrase: 'Demo' }))).json()).toEqual({ sent: 1, failed: 1, unknown: 0 });
    expect(send).toHaveBeenCalledExactlyOnceWith(202, 'Demo');
    expect(await (await handle(request({ id: id2, codes: [old, relinked], phrase: 'Demo' }))).json()).toEqual({ sent: 1, failed: 0, unknown: 0 });
    expect(send).toHaveBeenLastCalledWith(101, 'Demo');
    expect(await storage.read((await storage.list('')).filter((key) => key.includes(':revoked:')))).toEqual(['1']);
  });

  it('never contacts Telegram when claiming the intent fails', async () => {
    const send = vi.fn<TelegramSend>().mockResolvedValue('sent');
    const storage = { ...memoryKv(), compareAndWrite: vi.fn().mockRejectedValue(new Error('Store unavailable')) };
    const handle = createAlertHandler({ storage, send, linkSecret: secret });
    expect((await handle(request({ id, codes: [await makeLinkCode(101, secret)], phrase: 'Demo' }))).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it('allows one send per active link during the cooldown even with concurrent different IDs', async () => {
    let time = 1_700_000_000_000;
    const now = () => time;
    const storage = memoryKv(now);
    const code = await makeLinkCode(101, secret, time);
    const send = vi.fn<TelegramSend>().mockResolvedValue('sent');
    const handle = createAlertHandler({ storage, send, linkSecret: secret, now });
    const body = { codes: [code], phrase: 'Fictional cooldown message' };
    const responses = await Promise.all([id, id2].map(async (attempt) =>
      (await handle(request({ ...body, id: attempt }))).json()));
    expect(responses).toContainEqual({ sent: 1, failed: 0, unknown: 0 });
    expect(responses).toContainEqual({ sent: 0, failed: 1, unknown: 0 });
    expect(send).toHaveBeenCalledTimes(1);
    time += 120_000;
    const later = await handle(request({ ...body, id: 'fictional-alert-5555555555' }));
    expect(await later.json()).toEqual({ sent: 1, failed: 0, unknown: 0 });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('reports unknown delivery honestly and skips repeated chats and requests', async () => {
    const send = vi.fn<TelegramSend>().mockResolvedValue('unknown');
    const [first, second] = await Promise.all([makeLinkCode(101, secret), makeLinkCode(101, secret)]);
    const handle = createAlertHandler({ storage: memoryKv(), send, linkSecret: secret });
    const body = { id, codes: [first, second], phrase: 'Demo', place: 'https://maps.google.com/?q=0,0' };
    expect((await handle(request({ ...body, place: 'https://example.invalid' }))).status).toBe(400);
    expect(await (await handle(request(body))).json()).toEqual({ sent: 0, failed: 0, unknown: 1 });
    expect(await (await handle(request(body))).json()).toEqual({ sent: 0, failed: 0, unknown: 1 });
    expect(send).toHaveBeenCalledExactlyOnceWith(101, 'Demo\nhttps://maps.google.com/?q=0,0');
  });

  it('requires the webhook secret and issues links only for private starts', async () => {
    const send = vi.fn<TelegramSend>().mockResolvedValue('sent');
    const webhook = createTelegramWebhook(secret, 'fictional-webhook', send);
    const body = { message: { chat: { id: 101, type: 'private' }, text: '/start' } };
    expect((await webhook(request(body, 'wrong'))).status).toBe(403);
    await webhook(request({ message: { chat: { id: -100, type: 'group' }, text: '/start' } }, 'fictional-webhook'));
    await webhook(request({ message: { ...body.message, text: '/starter' } }, 'fictional-webhook'));
    expect(send).not.toHaveBeenCalled();
    expect((await webhook(request(body, 'fictional-webhook'))).status).toBe(200);
    expect(send).toHaveBeenCalledExactlyOnceWith(101, expect.stringContaining('T1-'));
  });

  it('requires Telegram to confirm acceptance and disables link previews', async () => {
    const http = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ ok: false }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const send = telegramSender('123:fictional', http);
    await expect(send(101, 'Fictional')).resolves.toBe('failed');
    await expect(send(101, 'Fictional')).resolves.toBe('sent');
    expect(JSON.parse(String(http.mock.calls[0][1]?.body))).toMatchObject({
      chat_id: 101, text: 'Fictional', link_preview_options: { is_disabled: true },
    });
  });
});

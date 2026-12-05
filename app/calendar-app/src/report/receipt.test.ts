import { describe, expect, it, vi } from 'vitest';
import { generatePartnerKeys, wrapPrivateKey, type ReportPayload } from '../../../shared/report';
import { createReportStore } from '../../../shared/report-store';
import { hashStaffPassword } from '../../../shared/staff-password';
import type { SafetyData, SafetySession } from '../../../shared/types';
import { deliverReceipt, isPending, submitReport, type Recipient } from './receipt';

const payload: Omit<ReportPayload, 'code'> = {
  v: 1, synthetic: true, harm: [], needs: ['legal'], urgency: 'days', lang: 'en', contact: 'i-call',
};

async function fixture() {
  const keys = await generatePartnerKeys();
  const recipient: Recipient = { id: 'demo', name: 'Fictional service', publicJwk: keys.publicJwk };
  const store = createReportStore([{ ...recipient, staff: [{
    id: 'staff', passHash: await hashStaffPassword('test'), wrapped: await wrapPrivateKey(keys.privateJwk, 'test', 1000),
  }] }]);
  let data: SafetyData = { version: 1, lang: 'en' };
  const write = vi.fn(async (next: SafetyData) => { data = structuredClone(next); });
  const session: SafetySession = {
    layer: 'safety', read: async () => structuredClone(data), write,
    deleteAll: async () => {}, setDuress: async () => {},
  };
  async function send(path: string, body: Record<string, unknown>) {
    expect((await session.read()).reports?.some(isPending)).toBe(true);
    const reply = await store.handle('POST', '/api/report/' + path, body);
    return Response.json(reply.body, { status: reply.status });
  }
  return { session, recipient, store, write, send };
}

describe('survivor report receipts', () => {
  it('does not send when storing the pending receipt fails', async () => {
    const { session, recipient, write, send } = await fixture();
    write.mockRejectedValueOnce(new Error('Storage unavailable'));
    const request = vi.fn(send);
    await expect(submitReport(session, recipient, payload, false, [], () => {}, request)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });

  it('keeps the pending receipt if the reply is lost and retries the same report once', async () => {
    const { session, recipient, store, send } = await fixture();
    const result = await submitReport(session, recipient, payload, false, [], () => {}, async (path, body) => {
      await send(path, body);
      throw new Error('Reply lost');
    });
    expect(result.status).toBe('unconfirmed');
    const pending = (await session.read()).reports?.find(isPending);
    expect(pending).toBeDefined();
    await expect(deliverReceipt(session, pending!, send)).resolves.toMatchObject({ status: 'accepted' });
    expect(store.events.filter(({ event }) => event === 'report.sent')).toHaveLength(1);
    expect((await session.read()).reports?.some(isPending)).toBe(false);
  });

  it('distinguishes an accepted report from a failed receipt update', async () => {
    const { session, recipient, store, write, send } = await fixture();
    const result = await submitReport(session, recipient, payload, false, [], () => {}, async (path, body) => {
      const reply = await send(path, body);
      write.mockRejectedValueOnce(new Error('Storage unavailable'));
      return reply;
    });
    expect(result.status).toBe('receipt-failed');
    expect(store.events).toHaveLength(1);
    expect((await session.read()).reports?.some(isPending)).toBe(true);
  });
});

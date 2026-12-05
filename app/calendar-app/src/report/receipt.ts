import { encryptReport, makeCode, makeToken, sha256, type Envelope, type ReportPayload } from '../../../shared/report';
import { removeEntries } from '../../../shared/incident-log';
import type { SafetySession, SentReport } from '../../../shared/types';

export interface PendingReceipt extends SentReport {
  pending: { envelope: Envelope; allowForwarding: boolean; attachmentIds: string[] };
}

export function isPending(receipt: SentReport): receipt is PendingReceipt {
  return 'pending' in receipt;
}

export interface Recipient {
  id: string;
  name: string;
  publicJwk: JsonWebKey;
}

export class ReportTooLarge extends Error {}

export async function reportRequest(path: string, body: Record<string, unknown>, signal?: AbortSignal): Promise<Response> {
  return fetch('/api/report/' + path, {
    method: 'POST', cache: 'no-store', signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function prepareReceipt(
  session: SafetySession, partner: Recipient, payload: Omit<ReportPayload, 'code'>,
  allowForwarding: boolean, attachmentIds: string[],
): Promise<PendingReceipt> {
  const code = makeCode();
  const receipt: PendingReceipt = {
    code, token: makeToken(), partnerId: partner.id, partnerName: partner.name, sentAt: Date.now(),
    pending: { envelope: await encryptReport({ ...payload, code }, partner.publicJwk), allowForwarding, attachmentIds },
  };
  const body = await submissionBody(receipt);
  if (new TextEncoder().encode(JSON.stringify(body)).length > 64_000) throw new ReportTooLarge();
  const data = await session.read();
  await session.write({ ...data, reports: [...(data.reports ?? []), receipt] });
  return receipt;
}

async function submissionBody(receipt: PendingReceipt) {
  const { code, token, partnerId, pending } = receipt;
  return {
    partnerId, codeHash: await sha256(code), tokenHash: await sha256(token),
    envelope: pending.envelope, allowForwarding: pending.allowForwarding,
  };
}

export async function finishReceipt(session: SafetySession, receipt: PendingReceipt): Promise<SentReport> {
  const { pending, ...accepted } = receipt;
  const data = await session.read();
  const reports = data.reports ?? [];
  if (!reports.some((item) => item.token === accepted.token)) throw new Error('Pending receipt is missing');
  await session.write({
    ...data,
    reports: reports.map((item) => item.token === accepted.token ? accepted : item),
  });
  return accepted;
}

export async function deliverReceipt(
  session: SafetySession, receipt: PendingReceipt, send = reportRequest,
): Promise<{ status: 'accepted'; report: SentReport } | { status: 'unconfirmed' | 'receipt-failed' | 'rejected' }> {
  let response: Response;
  try {
    response = await send('send', await submissionBody(receipt));
  } catch {
    return { status: 'unconfirmed' };
  }
  if (response.status !== 201) {
    return { status: [400, 409, 413].includes(response.status) ? 'rejected' : 'unconfirmed' };
  }
  try {
    return { status: 'accepted', report: await finishReceipt(session, receipt) };
  } catch {
    return { status: 'receipt-failed' };
  }
}

export async function submitReport(
  session: SafetySession, partner: Recipient, payload: Omit<ReportPayload, 'code'>,
  allowForwarding: boolean, attachmentIds: string[], onPrepared: () => void,
  send = reportRequest, signal?: AbortSignal,
) {
  signal?.throwIfAborted();
  const receipt = await prepareReceipt(session, partner, payload, allowForwarding, attachmentIds);
  signal?.throwIfAborted();
  onPrepared();
  return deliverReceipt(session, receipt, (path, body) => send(path, body, signal));
}

export async function removeAttached(session: SafetySession, ids: string[]): Promise<void> {
  const data = await session.read();
  if (data.log) await session.write({ ...data, log: removeEntries(data.log, ids) });
}

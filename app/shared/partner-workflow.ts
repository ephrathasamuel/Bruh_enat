import type { ReportPayload } from './report.js';

export const referralServices = { health: 'demo.osc', legal: 'svc.ewla' } as const;

export function referralTargets(needs: ReportPayload['needs'], ownPartner: string): string[] {
  return Object.entries(referralServices).flatMap(([need, partner]) =>
    partner !== ownPartner && needs.includes(need as 'health' | 'legal') ? [partner] : []);
}

export function referralSummary(report: ReportPayload): ReportPayload {
  return {
    v: 1, synthetic: true, code: report.code, harm: report.harm, needs: report.needs,
    urgency: report.urgency, lang: report.lang, contact: report.contact,
    ...(report.contact === 'safe-number' && { safeNumber: report.safeNumber, safeTime: report.safeTime }),
  };
}

// Her safety plan (lives only in SafetyData.plan, slot B). Phase 1 adds the type the contracts need;
// Phase 7 adds cleanPhone, planMessage, smsHref and toggleReady (CONTRACTS section 4).
export const READY_ITEMS = ['id', 'money', 'phone', 'medicine', 'keys', 'papers', 'clothes', 'children'] as const;
export type ReadyItem = (typeof READY_ITEMS)[number];
export interface SafetyPlan {
  person?: string; phone?: string; place?: string; codeWord?: string;
  /** The text her SMS app opens with. Empty = the code word alone. */
  message?: string; ready?: ReadyItem[]; notes?: string;
}

/** Ethiopian or international number to a dialable form, or null. Accepts spaces, dashes and brackets. */
export function cleanPhone(raw: string): string | null {
  const s = raw.trim().replace(/[\s\-().]/g, '');
  if (/^\+\d{8,15}$/.test(s)) return s;
  if (/^0[79]\d{8}$/.test(s)) return '+251' + s.slice(1); // Ethiopian mobile 09.. or 07..
  if (/^251[79]\d{8}$/.test(s)) return '+' + s;
  if (/^0\d{9}$/.test(s)) return '+251' + s.slice(1); // landline 011..
  return null;
}

/** The text her SMS app opens with: her message, else the code word. */
export const planMessage = (plan: SafetyPlan): string => (plan.message?.trim() || plan.codeWord?.trim() || '');

/** Opens her own SMS app; she presses send (rule 6: never say "sent"). */
export const smsHref = (phone: string, body: string): string => `sms:${phone}?body=${encodeURIComponent(body)}`;

export function toggleReady(plan: SafetyPlan, item: ReadyItem): SafetyPlan {
  const ready = plan.ready ?? [];
  return { ...plan, ready: ready.includes(item) ? ready.filter((x) => x !== item) : [...ready, item] };
}

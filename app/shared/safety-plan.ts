// Her safety plan (lives only in SafetyData.plan, slot B). Phase 1 adds the type the contracts need;
// Phase 7 adds cleanPhone, planMessage, smsHref and toggleReady (CONTRACTS section 4).
export const READY_ITEMS = ['id', 'money', 'phone', 'medicine', 'keys', 'papers', 'clothes', 'children'] as const;
export type ReadyItem = (typeof READY_ITEMS)[number];
export interface SafetyPlan {
  person?: string; phone?: string; place?: string; codeWord?: string;
  /** The text her SMS app opens with. Empty = the code word alone. */
  message?: string; ready?: ReadyItem[]; notes?: string;
}

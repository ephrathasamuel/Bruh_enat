import type { NeedArea } from './types.js';

export const HEW_NEEDS: NeedArea[] = ['health', 'psychosocial', 'legal', 'safety'];
export const HEW_DAY_MS = 86_400_000;
export type HewChoice = 'keep-code' | 'conversation-concept';
export interface HewCase {
  code: string;
  followUpAt: number;
  choice: HewChoice;
}

export function careClock(hours: number | null) {
  if (hours === null || !Number.isFinite(hours) || hours < 0) return 'unknown';
  if (hours <= 72) return 'within72';
  if (hours <= 120) return 'within120';
  return 'later';
}

export function orderNeeds(needs: NeedArea[]): NeedArea[] {
  return HEW_NEEDS.filter((need) => needs.includes(need));
}

export function hewFollowUp(now: number, urgent: boolean): number {
  return now + HEW_DAY_MS * (urgent ? 1 : 3);
}

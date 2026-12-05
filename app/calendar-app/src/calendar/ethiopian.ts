// Ethiopian calendar maths through the Julian day number. Month 13 is Pagume (5 days, 6 in a leap year).
import type { EthDay } from '../../../shared/types';

const EPOCH = 1723856;
const gregToJdn = (y: number, m: number, d: number): number => {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
};
export const ethToJdn = ({ year, month, day }: EthDay): number => 1724220 + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day;
export function jdnToEth(jdn: number): EthDay {
  const r = (jdn - EPOCH) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  return { year: 4 * Math.floor((jdn - EPOCH) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460), month: Math.floor(n / 30) + 1, day: (n % 30) + 1 };
}
export const toEth = (date: Date): EthDay => jdnToEth(gregToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate()));
export const daysInMonth = (year: number, month: number): number => (month < 13 ? 30 : year % 4 === 3 ? 6 : 5);
/** 0 = Sunday. */
export const weekday = (d: EthDay): number => (ethToJdn(d) + 1) % 7;
export const sameDay = (a: EthDay, b: EthDay): boolean => a.year === b.year && a.month === b.month && a.day === b.day;
export function addMonths(year: number, month: number, by: number): { year: number; month: number } {
  const i = year * 13 + (month - 1) + by;
  return { year: Math.floor(i / 13), month: (i % 13) + 1 };
}

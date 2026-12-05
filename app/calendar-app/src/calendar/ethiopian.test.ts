import { describe, expect, it } from 'vitest';
import { addMonths, daysInMonth, ethToJdn, jdnToEth, toEth, weekday } from './ethiopian';

describe('Ethiopian calendar', () => {
  it('known dates', () => {
    expect(toEth(new Date(2025, 8, 11))).toEqual({ year: 2018, month: 1, day: 1 }); // Meskerem 1, 2018
    expect(toEth(new Date(2023, 8, 12))).toEqual({ year: 2016, month: 1, day: 1 }); // after a Pagume 6 year
    expect(toEth(new Date(2026, 11, 5))).toEqual({ year: 2019, month: 3, day: 26 });
    expect(toEth(new Date(2024, 0, 7))).toEqual({ year: 2016, month: 4, day: 28 }); // Genna
  });
  it('round trip and weekday', () => {
    for (let j = 2460000; j < 2461500; j += 37) expect(ethToJdn(jdnToEth(j))).toBe(j);
    expect(weekday({ year: 2018, month: 1, day: 1 })).toBe(4); // 11 Sep 2025 was a Thursday
  });
  it('Pagume and month steps', () => {
    expect(daysInMonth(2015, 13)).toBe(6);
    expect(daysInMonth(2018, 13)).toBe(5);
    expect(addMonths(2018, 13, 1)).toEqual({ year: 2019, month: 1 });
    expect(addMonths(2019, 1, -1)).toEqual({ year: 2018, month: 13 });
  });
});

import { describe, expect, it } from 'vitest';
import { isAlarmSign, repeatCounter } from './alarm';
import { validPin } from '../shell/second-pin';

describe('loud sound triggers', () => {
  it('10 of the same key within 10 s, a different key resets, old taps fall out', () => {
    let t = 0; const hit = repeatCounter(10, 10_000, () => t);
    for (let i = 0; i < 9; i++) { expect(hit('d5')).toBe(false); t += 500; }
    expect(hit('d6')).toBe(false);
    for (let i = 0; i < 9; i++) { expect(hit('d6')).toBe(false); t += 1500; }
    expect(hit('d6')).toBe(false); // the first taps are older than 10 s
    t += 100; for (let i = 0; i < 9; i++) hit('k'); expect(hit('k')).toBe(true);
  });
  it('same sign 10 times at the end of the reminder text', () => {
    expect(isAlarmSign('buy bread !!!!!!!!!!')).toBe(true);
    expect(isAlarmSign('!!!!!!!!!')).toBe(false);
    expect(isAlarmSign('          ')).toBe(false);
  });
  it('PIN shapes', () => {
    expect(validPin('A', '1234')).toBe(true);
    expect(validPin('A', '12345')).toBe(false);
    expect(validPin('B', '12345')).toBe(true);
    expect(validPin('B', '12a4')).toBe(false);
  });
});

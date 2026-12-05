import { describe, expect, it } from 'vitest';
import { cleanPhone, planMessage, smsHref, toggleReady } from './safety-plan.js';

describe('safety plan', () => {
  it('cleans phone numbers', () => {
    expect(cleanPhone('0911 23 45 67')).toBe('+251911234567');
    expect(cleanPhone('251711234567')).toBe('+251711234567');
    expect(cleanPhone('+44 20 7946 0000')).toBe('+442079460000');
    expect(cleanPhone('011-551-0000')).toBe('+251115510000');
    expect(cleanPhone('12ab')).toBeNull();
    expect(cleanPhone('')).toBeNull();
  });
  it('message falls back to the code word', () => {
    expect(planMessage({ codeWord: 'mango' })).toBe('mango');
    expect(planMessage({ codeWord: 'mango', message: 'please call me' })).toBe('please call me');
    expect(planMessage({})).toBe('');
  });
  it('sms link and ready items', () => {
    expect(smsHref('+251911234567', 'mango tea')).toBe('sms:+251911234567?body=mango%20tea');
    const p = toggleReady({}, 'id');
    expect(p.ready).toEqual(['id']);
    expect(toggleReady(p, 'id').ready).toEqual([]);
  });
});

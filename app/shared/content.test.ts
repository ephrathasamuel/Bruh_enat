// The real content must always pass the guide engine's checks. A broken link, an unknown
// service or a missing English text fails the build before it can reach a phone.
import { describe, expect, it } from 'vitest';
import type { GuidePack, ServiceEntry } from './types.js';
import { validatePack } from './guide-engine.js';
import guide from '../content/guide.json' with { type: 'json' };
import services from '../content/services.json' with { type: 'json' };
import cards from '../content/cards.json' with { type: 'json' };
import en from '../content/en.json' with { type: 'json' };

const svc = services as ServiceEntry[];

describe('content packs', () => {
  it('the guide has no problems', () => {
    const ids = [...svc.map((s) => s.id), ...(cards as string[])];
    expect(validatePack(guide as GuidePack, ids, Object.keys(en))).toEqual([]);
  });
  it('every service and card has English text', () => {
    for (const s of svc) expect(Object.keys(en)).toContain(s.nameKey);
    for (const c of cards as string[]) expect(Object.keys(en)).toContain(c);
  });
  it('only verified services show a phone number', () => {
    for (const s of svc) {
      expect(s.id).toBeTruthy();
      expect(s.nameKey).toBeTruthy();
      expect(Array.isArray(s.needs)).toBe(true);
      if (s.phone) expect(s.verified).toBe(true);
    }
  });
  it('the "not safe" answer leads to 991 and 7711 first', () => {
    const danger = (guide as GuidePack).nodes.find((n) => n.id === 'danger')!;
    expect(danger.urgent).toBe(true);
    expect(danger.cards.slice(0, 2)).toEqual(['svc.991', 'svc.7711']);
  });
});

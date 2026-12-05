import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('registered places', () => {
  it('loads the registry only inside the tap handler', () => {
    const src = readFileSync(new URL('./RegisteredPlaces.tsx', import.meta.url), 'utf8');
    expect(src).toContain('onClick={loadPlaces}');
    expect(src).toContain('/api/registry/places?');
    expect(src).toContain('const loadPlaces = (): void =>');
  });

  it('filters by region and zone and labels demo data through content', () => {
    const src = readFileSync(new URL('./RegisteredPlaces.tsx', import.meta.url), 'utf8');
    expect(src).toContain("query.set('zone', zone)");
    expect(src).toContain('dir.reg.what');
  });

  it('uses a tel link and leave grace for a call', () => {
    const src = readFileSync(new URL('./RegisteredPlaces.tsx', import.meta.url), 'utf8');
    expect(src).toContain('href={`tel:${');
    expect(src).toContain('onClick={expectLeave}');
  });
});

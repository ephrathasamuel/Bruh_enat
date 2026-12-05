import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('area packs', () => {
  const dir = join(process.cwd(), '..', 'content', 'areas');
  const files = readdirSync(dir).filter((name) => name.endsWith('.json'));

  it('has area packs for the known regions', () => {
    expect(files.length).toBeGreaterThanOrEqual(14);
  });

  it('every entry has a source and never exposes an unverified phone', () => {
    for (const file of files) {
      const pack = JSON.parse(readFileSync(join(dir, file), 'utf8')) as {
        entries: Array<{ id: string; sources: string[]; phonePublished?: string; phoneVerified?: boolean; checkedOn?: string }>;
      };
      expect(pack.entries).toBeInstanceOf(Array);
      for (const entry of pack.entries) {
        expect(entry.id).toBeTruthy();
        expect(entry.sources.length).toBeGreaterThan(0);
        if (entry.phonePublished) {
          expect(entry.phoneVerified).toBe(true);
          expect(entry.checkedOn).toBeTruthy();
        }
      }
    }
  });

  it('ids are unique across the packs', () => {
    const ids = files.flatMap((file) => {
      const pack = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { entries: Array<{ id: string }> };
      return pack.entries.map((entry) => entry.id);
    });
    expect(new Set(ids).size).toBe(ids.length);
  });
});

import { describe, expect, it } from 'vitest';
import { addEntry, emptyLog, MAX_TEXT, prune, removeEntries, turnOff } from './incident-log.js';

describe('private notes', () => {
  it('starts disabled and ignores additions until enabled', () => {
    const log = emptyLog();
    expect(addEntry(log, ['money'], 'Synthetic note', 0, 'note')).toEqual(log);
  });

  it('deduplicates categories, limits the note length, and prunes expired entries', () => {
    const log = { ...emptyLog(), enabled: true, autoDeleteDays: 7 as const };
    const past = addEntry(log, ['money'], '', 0, 'old');
    const now = 7 * 86_400_000;
    const next = addEntry(past, ['money', 'money'], 'a'.repeat(MAX_TEXT + 1), now, 'new');
    expect(next.entries).toEqual([{ id: 'new', at: now, types: ['money'], text: 'a'.repeat(MAX_TEXT) }]);
    expect(prune({ ...past, autoDeleteDays: 0 }, now).entries).toHaveLength(1);
    expect(removeEntries(next, ['new']).entries).toEqual([]);
    expect(turnOff(next)).toEqual({ enabled: false, autoDeleteDays: 7, entries: [] });
  });
});

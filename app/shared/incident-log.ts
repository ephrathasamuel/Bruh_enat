import type { IncidentLog, LogType } from './types.js';

export const LOG_TYPES: LogType[] = ['physical', 'sexual', 'threats', 'money', 'phone', 'other'];
export const MAX_TEXT = 600;
const DAY = 86_400_000;
export const emptyLog = (): IncidentLog => ({ enabled: false, autoDeleteDays: 30, entries: [] });

export function prune(log: IncidentLog, now: number): IncidentLog {
  if (!log.enabled || log.autoDeleteDays === 0) return log;
  const entries = log.entries.filter((entry) => entry.at > now - log.autoDeleteDays * DAY);
  return entries.length === log.entries.length ? log : { ...log, entries };
}

export function addEntry(log: IncidentLog, types: LogType[], text: string, now: number, id: string): IncidentLog {
  if (!log.enabled) return log;
  const categories = LOG_TYPES.filter((type) => types.includes(type));
  const note = text.trim().slice(0, MAX_TEXT);
  const current = prune(log, now);
  if (categories.length === 0 && !note) return current;
  return { ...current, entries: [{ id, at: now, types: categories, ...(note && { text: note }) }, ...current.entries] };
}

export const removeEntries = (log: IncidentLog, ids: string[]): IncidentLog =>
  ({ ...log, entries: log.entries.filter((entry) => !ids.includes(entry.id)) });

export const turnOff = (log: IncidentLog): IncidentLog => ({ ...log, enabled: false, entries: [] });

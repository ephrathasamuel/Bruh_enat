// Loud sound with NO PIN (owner, 5 Dec). Triggers on the landing page only: the same day tapped 10 times in 10 s,
// the same sign typed 10 times in the reminder box, the same PIN key 10 times. Phase 7b adds the one alert.
export const ALARM_EVENT = 'emergency-sign';

/** Counts the same key; true on the 10th within 10 s. A different key starts again. */
export function repeatCounter(times = 10, windowMs = 10_000, now = () => performance.now()) {
  let key: string | null = null;
  let hits: number[] = [];
  return (k: string): boolean => {
    const at = now();
    if (k !== key) { key = k; hits = []; }
    hits = [...hits.filter((x) => at - x < windowMs), at];
    if (hits.length >= times) { hits = []; return true; }
    return false;
  };
}

/** True when the text ends with the same sign (not a space) 10 times. */
export function isAlarmSign(text: string): boolean {
  const m = /(\S)\1{9}$/u.exec([...text].join(''));
  return m !== null;
}

export function emergencySign(): void {
  window.dispatchEvent(new CustomEvent(ALARM_EVENT));
}

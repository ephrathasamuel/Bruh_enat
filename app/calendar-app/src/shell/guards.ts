// Locks and quick exit (rules 16 and 17). Any leave (blur, hidden) locks at once, except ONE leave after her own
// Call, SMS, location or confirm (expectLeave): that grace is used up when she comes back, no time window.
// Idle 60 s always locks. Quick exit: Back button, Shift three times, a hard shake.
export interface Guards { expectLeave(): void; dispose(): void }
export interface GuardOptions { onLock(): void; onQuickExit(): void; idleMs?: number }

export function installGuards({ onLock, onQuickExit, idleMs = 60_000 }: GuardOptions): Guards {
  let grace = false; // her own action will take her away once
  let away = false; // she left with grace and has not come back yet
  let idle = 0;
  const resetIdle = () => { clearTimeout(idle); idle = window.setTimeout(onLock, idleMs); };
  const left = () => {
    if (away) return; // blur and hidden fire for the same leave
    if (grace) { grace = false; away = true; return; }
    onLock();
  };
  const back = () => { if (away && !document.hidden && document.hasFocus()) away = false; resetIdle(); };
  const onVis = () => (document.hidden ? left() : back());
  let shifts: number[] = [];
  const onKey = (e: KeyboardEvent) => {
    resetIdle();
    if (e.key !== 'Shift' || e.repeat) return;
    const now = performance.now();
    shifts = [...shifts.filter((x) => now - x < 1200), now];
    if (shifts.length >= 3) { shifts = []; onQuickExit(); }
  };
  let shakes: number[] = [];
  const onMotion = (e: DeviceMotionEvent) => {
    const a = e.acceleration;
    if (!a || Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) < 25) return;
    const now = performance.now();
    shakes = [...shakes.filter((x) => now - x < 1000), now];
    if (shakes.length >= 3) { shakes = []; onQuickExit(); }
  };
  const onPop = () => { history.pushState(null, '', location.href); onQuickExit(); };
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.('a[href]');
    if (a && /^(tel|sms|mailto):/i.test(a.getAttribute('href') ?? '')) grace = true;
  };
  const activity = ['pointerdown', 'wheel', 'touchmove', 'scroll'] as const;

  history.pushState(null, '', location.href); // same URL (rule 4): only gives Back something to catch
  window.addEventListener('blur', left);
  window.addEventListener('focus', back);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('devicemotion', onMotion);
  window.addEventListener('popstate', onPop);
  document.addEventListener('click', onClick, true);
  activity.forEach((n) => window.addEventListener(n, resetIdle, { passive: true, capture: true }));
  resetIdle();

  return {
    expectLeave: () => { grace = true; },
    dispose() {
      clearTimeout(idle);
      window.removeEventListener('blur', left);
      window.removeEventListener('focus', back);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('devicemotion', onMotion);
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick, true);
      activity.forEach((n) => window.removeEventListener(n, resetIdle, { capture: true }));
    },
  };
}

/** Same minimum time for right and wrong PINs. */
export async function atLeast<T>(p: Promise<T>, ms: number): Promise<T> {
  const [v] = await Promise.all([p, new Promise((r) => setTimeout(r, ms))]);
  return v;
}

// Digital Bridge accessibility bar (owner's open source project, MIT, public/db-assist.LICENSE.txt), plugged in
// without changing its code. It is a pinned copy served from our own site (no outside request), and set up so
// nothing she reads or types leaves the phone:
// * voice: 'device' and no api: read aloud uses the phone's own voice only; no voice server, no language packs.
// * voice typing: the browser's speech service can send audio to a cloud service (rule 2), so the bar gets no
//   speech recognition. It then says voice typing is not available, and typing still works. Our own on device
//   voice (Phase 8b) takes the reference saved here, before it is hidden.
// * quietAssist() runs on lock and quick exit: stops speech and clears any text the bar showed.
// * Its saved settings (key db-assist-settings) are display choices only (text size, contrast, language),
//   the same kind as the theme exception in rule 3. forgetAssist() removes them on "delete everything".

type RecognitionCtor = new () => EventTarget;
const HOST_ID = 'db-assist-host';
const SETTINGS_KEY = 'db-assist-settings';

let deviceRecognition: RecognitionCtor | null = null;
/** The speech recognition constructor saved before the bar loads; for our own on device voice only. */
export const savedRecognition = (): RecognitionCtor | null => deviceRecognition;

function hideRecognition(): void {
  const w = window as unknown as Record<string, RecognitionCtor | undefined>;
  deviceRecognition = w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
  for (const name of ['SpeechRecognition', 'webkitSpeechRecognition']) {
    try {
      Object.defineProperty(window, name, { value: undefined, configurable: true, writable: true });
    } catch {
      // not configurable here: the bar may offer voice typing; the gate check in docs/ACCESSIBILITY.md catches it
    }
  }
}

/** Adds the bar once. Safe to call again. */
export function loadAssist(lang: 'am' | 'en' = 'am'): void {
  if (document.getElementById(HOST_ID) || document.querySelector('script[data-db-assist]')) return;
  hideRecognition();
  (window as unknown as { DigitalBridgeAssist: Record<string, string> }).DigitalBridgeAssist = {
    lang,
    voice: 'device',
    position: 'left', // Quick exit stays on the right
  };
  const s = document.createElement('script');
  s.src = `${import.meta.env.BASE_URL}db-assist.js`;
  s.defer = true;
  s.dataset.dbAssist = '';
  document.head.append(s);
}

/** On lock and quick exit: stop speaking and clear what the bar showed or heard. */
export function quietAssist(): void {
  window.speechSynthesis?.cancel();
  const root = document.getElementById(HOST_ID)?.shadowRoot;
  if (!root) return;
  root.querySelectorAll('[role="status"]').forEach((n) => { n.textContent = ''; });
  root.querySelectorAll('textarea').forEach((n) => { n.value = ''; });
  root.querySelectorAll('audio').forEach((n) => { n.pause(); n.removeAttribute('src'); });
}

/** On "delete everything": also forget the bar's display settings. */
export function forgetAssist(): void {
  quietAssist();
  try { localStorage.removeItem(SETTINGS_KEY); } catch { /* storage blocked: nothing saved */ }
}

// Digital Bridge accessibility bar (owner's open source project, MIT, public/db-assist.LICENSE.txt), plugged in
// without changing its code. It is a pinned copy served from our own site (no outside request on load), set up so
// what she reads stays on the phone:
// * voice: 'auto' with the owner's API (owner decision 5 Dec): phone voice first, owner's voice server and language packs
//   only when the phone lacks the language.
// * voice typing (owner decision 5 Dec): the browser's speech service sends her voice to a cloud service (Google in
//   Chrome). So the bar gets a wrapper: before it listens, an in page dialog says so plainly; only her yes starts
//   it. The yes lasts until the next lock. Our own voice feature takes the real engine from savedRecognition().
// * quietAssist() runs on lock and quick exit: stops speech and listening, clears text the bar showed.
// * Its saved settings (key db-assist-settings) are display choices only (text size, contrast, language),
//   the same kind as the theme exception in rule 3. forgetAssist() removes them on "delete everything".
type Handler = ((e: Event) => void) | null;
interface Engine extends EventTarget {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: Handler; onerror: Handler; onend: Handler; onspeechstart?: Handler; onspeechend?: Handler;
  start(): void; stop(): void; abort(): void;
}
type RecognitionCtor = new () => Engine;
const HOST_ID = 'db-assist-host';
const SETTINGS_KEY = 'db-assist-settings';

// Words for the consent dialog. NEED (copilot): move these keys into the shared strings so t('key') serves them.
const WORDS = {
  am: {
    'voiceTyping.title': 'በድምፅ መጻፍ',
    'voiceTyping.body': 'በድምፅ መጻፍ ድምፅዎን ወደ ጎግል ይልካል፤ እዚያ ወደ ጽሑፍ ይቀየራል። ይህ ለእርስዎ ደህና ከሆነ ብቻ ይጠቀሙ።',
    'voiceTyping.yes': 'ተጠቀም',
    'voiceTyping.no': 'አይ፣ በእጅ ልጻፍ',
  },
  en: {
    'voiceTyping.title': 'Voice typing',
    'voiceTyping.body': 'Voice typing sends your voice to Google, where it is turned into words. Use it only if that is fine for you.',
    'voiceTyping.yes': 'Use voice typing',
    'voiceTyping.no': 'No, I will type',
  },
} as const;
type WordKey = keyof typeof WORDS.en;
let uiLang: 'am' | 'en' = 'am';
const word = (k: WordKey) => WORDS[uiLang][k];

let realRecognition: RecognitionCtor | null = null;
let agreed = false; // her yes, until the next lock
let openDialog: HTMLDialogElement | null = null;
const live = new Set<Engine>();

/** The real speech recognition constructor, saved before the bar loads; for our own voice feature. */
export const savedRecognition = (): RecognitionCtor | null => realRecognition;

/** Asks in the page (never window.confirm, rule 17). Resolves true only on her yes. */
function askVoiceTyping(): Promise<boolean> {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.setAttribute('aria-labelledby', 'vt-title');
    d.style.cssText = 'max-width:min(28rem,calc(100vw - 2rem));padding:1rem;border-radius:12px;font:inherit';
    const h = document.createElement('h2'); h.id = 'vt-title'; h.textContent = word('voiceTyping.title');
    const p = document.createElement('p'); p.textContent = word('voiceTyping.body');
    const row = document.createElement('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem';
    const btn = (text: string, yes: boolean) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = text; b.style.cssText = 'min-height:44px;min-width:44px;padding:.5rem 1rem;font:inherit';
      b.onclick = () => d.close(yes ? 'yes' : 'no');
      return b;
    };
    const no = btn(word('voiceTyping.no'), false);
    row.append(no, btn(word('voiceTyping.yes'), true));
    d.append(h, p, row);
    const back = document.activeElement as HTMLElement | null;
    d.addEventListener('close', () => {
      openDialog = null;
      d.remove();
      back?.focus?.();
      resolve(d.returnValue === 'yes'); // Esc gives '' = no
    });
    document.body.append(d);
    openDialog = d;
    d.showModal();
    no.focus(); // the safe choice is focused first
  });
}

/** What the bar sees as SpeechRecognition: same shape, but asks her first. */
function guardedRecognition(Real: RecognitionCtor): RecognitionCtor {
  return class Guarded extends EventTarget implements Engine {
    lang = ''; continuous = false; interimResults = false; maxAlternatives = 1;
    onresult: Handler = null; onerror: Handler = null; onend: Handler = null; onspeechstart: Handler = null; onspeechend: Handler = null;
    private real: Engine | null = null;
    private stopped = false;
    start(): void {
      live.add(this);
      const go = (yes: boolean) => {
        if (!yes || this.stopped) { live.delete(this); this.onend?.(new Event('end')); return; }
        agreed = true;
        const r = new Real();
        Object.assign(r, { lang: this.lang, continuous: this.continuous, interimResults: this.interimResults, maxAlternatives: this.maxAlternatives });
        r.onresult = (e) => this.onresult?.(e);
        r.onerror = (e) => this.onerror?.(e);
        r.onspeechstart = (e) => this.onspeechstart?.(e);
        r.onspeechend = (e) => this.onspeechend?.(e);
        r.onend = (e) => { live.delete(this); this.onend?.(e); };
        this.real = r;
        r.start();
      };
      if (agreed) go(true); else void askVoiceTyping().then(go);
    }
    stop(): void { this.stopped = true; if (this.real) this.real.stop(); else openDialog?.close('no'); }
    abort(): void { this.stopped = true; if (this.real) this.real.abort(); else openDialog?.close('no'); }
  };
}

function guardRecognition(): void {
  const w = window as unknown as Record<string, RecognitionCtor | undefined>;
  realRecognition = w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
  const value = realRecognition ? guardedRecognition(realRecognition) : undefined;
  for (const name of ['SpeechRecognition', 'webkitSpeechRecognition']) {
    try {
      Object.defineProperty(window, name, { value, configurable: true, writable: true });
    } catch {
      // not configurable: the gate check in docs/ACCESSIBILITY.md catches it
    }
  }
}

/** Adds the bar once. Safe to call again. */
export function loadAssist(lang: 'am' | 'en' = 'am'): void {
  if (document.getElementById(HOST_ID) || document.querySelector('script[data-db-assist]')) return;
  uiLang = lang;
  guardRecognition();
  (window as unknown as { DigitalBridgeAssist: Record<string, string> }).DigitalBridgeAssist = {
    lang,
    // Owner decision 5 Dec: phone voice first; when the phone has no voice for the language, the bar offers the owner's
    // Digital Bridge voice server and its language packs (om, ti, so). Only then does read aloud text leave the phone.
    voice: 'auto',
    api: 'https://digital-bridge-api.onrender.com/api/v1',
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
  agreed = false; // ask again after a lock
  openDialog?.close('no');
  live.forEach((e) => e.abort());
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

// Staff pages follow the bar's language setting (owner 5 Dec). The bar sends no event of its own and we do not change
// its code, so we listen for changes to its language select inside its shadow root.
export type PageLang = 'en' | 'am' | 'om' | 'ti' | 'so';
const PAGE_LANGS: readonly string[] = ['en', 'am', 'om', 'ti', 'so'];
const isPageLang = (v: unknown): v is PageLang => typeof v === 'string' && PAGE_LANGS.includes(v);

/** The language saved in the bar's settings (a display choice only), if any. */
export function savedAssistLang(): PageLang | null {
  try {
    const v: unknown = (JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null') as { lang?: unknown } | null)?.lang;
    return isPageLang(v) ? v : null;
  } catch { return null; }
}

/** Calls back each time she picks a language in the bar. Returns a function that stops listening. */
export function onAssistLang(callback: (lang: PageLang) => void): () => void {
  const onChange = (e: Event) => {
    const el = e.target as HTMLSelectElement | null;
    if (el?.id === 'db-assist-lang' && isPageLang(el.value)) callback(el.value);
  };
  let root: ShadowRoot | null = null;
  const attach = () => {
    root = document.getElementById(HOST_ID)?.shadowRoot ?? null;
    if (!root) return false;
    root.addEventListener('change', onChange);
    return true;
  };
  let watch: MutationObserver | null = null;
  if (!attach()) {
    watch = new MutationObserver(() => { if (attach()) { watch?.disconnect(); watch = null; } });
    watch.observe(document.body, { childList: true });
  }
  return () => { watch?.disconnect(); root?.removeEventListener('change', onChange); };
}

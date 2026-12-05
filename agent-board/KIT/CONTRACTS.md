# Contracts (copy of the rehearsal code, 4 Dec night)

Use: Phase 1 of the rebuild starts by typing `app/shared/types.ts` from section 1 below. All modules plug together only through these types and signatures. Change a contract only when all three people agree, in one small commit, and tell every agent.

Rule for agents: implement the signatures exactly as written here. Bodies are yours; names, fields and return types are not.

## 0. Folder map (same as the rehearsal)

```
app/
  shared/          pure TypeScript, runs in browser and Node (types, guide engine, report crypto and store,
                   incident log, safety plan, intent matcher, USSD menu) + their *.test.ts
  content/         language packs and data (JSON only, no code)
  calendar-app/    Vite + React 19 + TypeScript strict, three pages: index.html, partner.html, ussd.html
    api/           alert.ts, telegram.ts, _lib/link-code.ts (Vercel style handlers)
    public/sw.js   offline service worker (hand written, cache cal-v2: each page under its own key)
    public/manifest.webmanifest, public/icon.svg   install manifest + plain calendar icon
    src/           calendar, cover, decoy, directory, i18n, log, partner, pin, report, safety, safety/learn,
                   shell, ui, ussd, vault
```
Packages: react, react-dom; dev: vite, @vitejs/plugin-react, typescript, vitest, @types/*. Nothing else.
Scripts: `npm run check` = `tsc --noEmit && vitest run`. Vitest runs from `calendar-app` with `dir: '..'` so it finds `shared/**/*.test.ts` too.

## 1. app/shared/types.ts (verbatim)

```ts
// Shared contracts for every module and every AI tool that writes code for this project.
// Code plugs together only through these types. Change them only when the whole team agrees,
// in one small commit. Frozen on Thursday 3 Dec.
// Phase 1 types are complete. Phase 2 adds: decoy layer (duress PIN B2), alerts, report, assistant.

export type Lang = 'am' | 'om' | 'ti' | 'so' | 'en';

/** Every screen the shell can show. Screens never switch themselves: they call ShellApi. */
export type Screen = 'calendar' | 'pin' | 'cover' | 'safety' | 'borrowed';

/** Why the PIN pad was opened: "My notes" in the menu, or the emergency mark. */
export type PinPurpose = 'notes' | 'emergency';

/** Ethiopian calendar date (month 13 = Pagume). */
export interface EthDay {
  year: number;
  month: number;
  day: number;
}

/** A plain calendar reminder. Not secret: stored unencrypted, visible without a PIN. */
export interface CalendarReminder {
  id: string;
  date: EthDay;
  text: string;
}

/** PIN A content: the ordinary household list she can show anyone. */
export interface CoverItem {
  id: string;
  text: string;
  done: boolean;
}
export interface CoverData {
  version: 1;
  items: CoverItem[];
  notes: CalendarReminder[];
  /** True once PIN B was created from this cover (long press). Kept only inside encrypted slot A. */
  secondSet?: boolean;
}

/** PIN B content. Phase 2 adds incident log, report codes, contacts, safety plan. */
export interface SafetyData {
  version: 1;
  lang: Lang;
  /** Reports she sent (SPEC 21.3). The token proves it is hers when she checks status or withdraws. */
  reports?: SentReport[];
  /** Encrypted incident log (SPEC 7). Off by default. */
  log?: IncidentLog;
  /** True once she set an emergency PIN (B2). The PIN itself lives only in slot C. */
  duressSet?: boolean;
  /** Learn page progress (round 7): ids of lessons she marked done. Only inside the vault. */
  learn?: { done: string[] };
  /** Her safety plan and trusted person (overnight steps 4 and 5). Only inside the vault. */
  plan?: import('./safety-plan').SafetyPlan;
  /** First open note seen (SPEC 20: general help not a doctor or lawyer, synthetic demo). */
  welcomed?: boolean;
}

/** Slot C: what the emergency PIN (B2) opens. An ordinary looking diary she prepared (SPEC 13). */
export interface DecoyData {
  version: 1;
  diary: { id: string; at: number; text: string }[];
}

export type LogType = 'physical' | 'sexual' | 'threats' | 'money' | 'phone' | 'other';
export interface LogEntry {
  id: string;
  at: number;
  types: LogType[];
  text?: string;
}
export interface IncidentLog {
  enabled: boolean;
  autoDeleteDays: 0 | 7 | 30; // 0 = never
  entries: LogEntry[];
}

export interface SentReport {
  code: string;
  token: string;
  partnerId: string;
  partnerName: string;
  sentAt: number;
}

/**
 * What unlock(pin) gives back. A layer never sees another layer.
 * 'none' means wrong PIN. Wrong and right PINs take the same minimum time.
 */
export type VaultSession =
  | { layer: 'none' }
  | {
      layer: 'cover';
      read(): Promise<CoverData>;
      write(data: CoverData): Promise<void>;
    }
  | {
      layer: 'safety';
      read(): Promise<SafetyData>;
      write(data: SafetyData): Promise<void>;
      deleteAll(): Promise<void>;
      /** Sets (or with null removes) the emergency PIN B2 and the diary it shows. Must differ from A and B. */
      setDuress(pin: string | null, diary?: DecoyData): Promise<void>;
    }
  | {
      /** Opened by the emergency PIN B2. Slot B is already wiped when this is returned. */
      layer: 'decoy';
      read(): Promise<DecoyData>;
      write(data: DecoyData): Promise<void>;
    };

export type CoverSession = Extract<VaultSession, { layer: 'cover' }>;
export type SafetySession = Extract<VaultSession, { layer: 'safety' }>;
export type DecoySession = Extract<VaultSession, { layer: 'decoy' }>;

export interface Vault {
  /** True once PIN A exists. Never says whether PIN B exists. */
  hasCoverPin(): Promise<boolean>;
  /** Creates or replaces the PIN for one slot. Replacing a slot's PIN wipes that slot. */
  setPin(slot: 'A' | 'B', pin: string): Promise<void>;
  unlock(pin: string): Promise<VaultSession>;
  /** Same work as unlock, but only PIN B opens; PIN A and the Quiet PIN do nothing (never wipes B). */
  openSafetyOnly(pin: string): Promise<SafetySession | null>;
  /** Delete everything in the vault: both slots refilled with random bytes, PIN A marker cleared.
   *  The shell also clears reminders, caches and the service worker (SPEC 4). */
  wipeAll(): Promise<void>;
}

/** The only way screens change. Owned by the shell. */
export interface ShellApi {
  goTo(screen: Screen, purpose?: PinPurpose): void;
  /** Cover the screen and drop every unlocked session (blur, idle, app switch). */
  lock(): void;
  /** Clear sensitive state, show the calendar, replace the address. Navigation, not erasure. */
  quickExit(): void;
}

// ---- Screen props (UI components receive only these) ----

export interface CalendarHomeProps {
  reminders: CalendarReminder[];
  onAddReminder(r: Omit<CalendarReminder, 'id'>): void;
  onDeleteReminder(id: string): void;
  /** "My notes" in the menu. */
  onNotesRequested(): void;
  /** The small emergency mark, styled as a date dot. The calendar never knows what it does. */
  onMarkTouched(): void;
  /** Ordinary calendar language setting (am, om, ti, en). */
  lang?: Lang;
  onLangChange?(lang: Lang): void;
}

export interface PinPadProps {
  purpose: PinPurpose;
  /** Resolves after the shell's fixed minimum delay. On 'wrong' the pad shows the same message every time. */
  onSubmit(pin: string): Promise<'ok' | 'wrong'>;
  onCancel(): void;
}

export interface CoverScreenProps {
  session: CoverSession;
  onExit(): void;
  /** Hidden: a 2 second press on the title opens "create second PIN" (PIN B). Taught in person by helpers. */
  onTitleLongPress?(): void;
  /** Hidden door (owner, 4 Dec): PIN B typed (or picture items tapped) in "add item" opens B after 6 s idle. */
  onSecretTry?(pin: string): Promise<boolean>;
}

// ---- Safe next step guide (SPEC 3). Content lives in app/content/guide.json; one engine renders all paths. ----

export type NeedArea = 'health' | 'psychosocial' | 'legal' | 'safety';

export interface ServiceEntry {
  id: string;
  nameKey: string;
  phone?: string;
  verified: boolean; // only verified entries show a phone number; others say "not yet checked"
  needs: NeedArea[];
}

export interface GuideChoice {
  labelKey: string;
  next: string; // id of another node
}

export interface GuideNode {
  id: string;
  textKey: string; // every word comes from the language packs
  audio?: string; // clip file name, played only when she presses play
  choices: GuideChoice[]; // empty = end node
  cards: string[]; // service ids or card ids shown under the text
  urgent?: boolean; // shows 991 and 7711 at the top, always
}

export interface GuidePack {
  version: 1;
  start: string;
  nodes: GuideNode[];
}

export interface GuideWalker {
  current(): GuideNode;
  /** Follow choice number i of the current node. Throws on a bad index. */
  choose(i: number): GuideNode;
  /** Go one step back; at the start it stays at the start. */
  back(): GuideNode;
  /** Ids visited so far, start first. */
  path(): string[];
}

// ---- Safety space screen (PIN B). Phase 1: help now, guide, services, reporting, until help arrives. ----
export interface SafetySpaceProps {
  session: SafetySession;
  /** Always visible button: back to the calendar, address replaced. */
  onQuickExit(): void;
}
```

## 2. app/shared/report.ts (confidential report crypto)

```ts
import type { Lang, NeedArea } from './types';

export type HarmType = 'physical' | 'sexual' | 'emotional' | 'economic' | 'online' | 'practice' | 'other' | 'unsaid';
export type AgeRange = 'u18' | '18-29' | '30-44' | '45+';
export type Urgency = 'now' | 'days' | 'later';
/** "Contact or other restrictions" from the inter agency referral form, chosen by her. */
export type ContactRule = 'i-call' | 'safe-number' | 'in-person';

export interface ReportPayload {
  v: 1;
  synthetic: true; // demo builds only ever send synthetic data
  code: string; // reference code she quotes when she calls or visits
  harm: HarmType[];
  needs: NeedArea[];
  ageRange?: AgeRange;
  /** SPEC 18.7: under 18, she confirmed a safe adult or a service is helping her. */
  safeAdult?: true;
  urgency: Urgency;
  lang: Lang;
  contact: ContactRule;
  safeNumber?: string;
  safeTime?: string;
  note?: string; // optional free text, folded by default
  log?: { at: number; types: string[]; text?: string }[]; // incident log entries she chose to attach
}

export interface Envelope {
  v: 1;
  epk: JsonWebKey; // her one time public key
  salt: string; // base64
  iv: string; // base64
  ct: string; // base64
}

export type ReportState = 'sent' | 'seen' | 'accepted' | 'declined' | 'done' | 'withdrawn' | 'expired';
export type DeclineReason = 'full' | 'not-right' | 'outside-area';

export interface WrappedKey { salt: string; iv: string; ct: string; iterations: number }

export const b64: (u: Uint8Array) => string;
export const unb64: (s: string) => Uint8Array<ArrayBuffer>;
export function generatePartnerKeys(): Promise<{ publicJwk: JsonWebKey; privateJwk: JsonWebKey }>;
/** ECDH P-256 one time key + HKDF SHA-256 (info 'ye-enat-report-v1') + AES-GCM. */
export function encryptReport(payload: ReportPayload, partnerPublicJwk: JsonWebKey): Promise<Envelope>;
export function decryptReport(env: Envelope, partnerPrivateJwk: JsonWebKey): Promise<ReportPayload>;
/** Easy to read aloud (no 0/O, 1/I). */
export function makeCode(): string;
export const makeToken: () => string; // b64 of 16 random bytes
export function sha256(text: string): Promise<string>; // base64
/** PBKDF2 SHA-256 -> AES-GCM wrap of the partner private key with the staff passphrase. */
export function wrapPrivateKey(privateJwk: JsonWebKey, pass: string, iterations?: number /* 200_000 */): Promise<WrappedKey>;
export function unwrapPrivateKey(w: WrappedKey, pass: string): Promise<JsonWebKey>;
```

## 3. app/shared/report-store.ts (server side, in memory; mounted in the Vite dev server)

```ts
export const REPORT_TTL_MS = 24 * 3600_000;   // ciphertext lives 24 h
export const STATUS_TTL_MS = 7 * 24 * 3600_000; // content free status lives 7 days
export interface StaffEntry { id: string; passHash: string; wrapped: WrappedKey }
export interface PartnerEntry { id: string; name: string; publicJwk: JsonWebKey; staff: StaffEntry[] }
export interface AccessEntry { staffId: string; ref: string /* first 8 chars of code hash */; action: 'open' | 'accepted' | 'declined' | 'done'; at: number }
export type Res = { status: number; body: unknown };
export function createReportStore(partners: PartnerEntry[], now?: () => number): {
  handle(method: string, path: string, body?: Record<string, unknown>): Promise<Res>;
  events: { event: string; at: number }[]; // event names only, never content
  access: AccessEntry[];
};
```
Routes handled by `handle` (all JSON, `Cache-Control: no-store`, no request logging):

| Method, path | Body | Answer |
|---|---|---|
| POST /api/report/send | `{ partnerId, codeHash, tokenHash, envelope }` | 201 `{state:'sent'}`; 400 bad; 409 exists; 413 over 64 000 chars |
| POST /api/report/status | `{ codeHash, token }` | 200 `{state, reason?}`; 404 for unknown code AND wrong token (same answer) |
| POST /api/report/withdraw | `{ codeHash, token }` | 200; envelope dropped, state 'withdrawn' |
| GET /api/partner/list | none | `[{id, name, publicJwk}]` (her phone calls this only after she taps "Choose a service") |
| POST /api/partner/login | `{ partnerId, staffId, pass }` | 200 `{token, wrapped, name}` (8 h session); 401 |
| POST /api/partner/inbox | `{ session }` | `[{id, state, reason?, sentAt, envelope}]` for this partner only |
| POST /api/partner/action | `{ session, id, action, reason? }` | open (sent to seen), accepted, declined (drops envelope), done (drops envelope); writes an AccessEntry |
| POST /api/partner/access | `{ session }` | access records of this partner's staff |

Vite plugin `reportApi()` in `vite.config.ts` loads `content/demo/partners.json` and mounts `handle` for `/api/report/*` and `/api/partner/*` (dev server only: a production build has no such routes, see README risk list).
Demo partners (SYNTHETIC, passphrases public on purpose): `svc.ewla` "EWLA legal aid (DEMO KEY)" staff `ewla.staff01` / `ewla-demo-01`, `ewla.staff02` / `ewla-demo-02`; `demo.osc` "Sample Zone One Stop Centre (SYNTHETIC)" staff `osc.staff01` / `osc-demo-01`. Made by `app/scripts/make-demo-partners.ts`.

## 4. Other shared modules

```ts
// shared/guide-engine.ts
export function validatePack(pack: GuidePack, serviceIds: string[], textKeys: string[]): string[]; // [] = no problems
export function createWalker(pack: GuidePack): GuideWalker;

// shared/incident-log.ts
export const LOG_TYPES: LogType[]; // ['physical','sexual','threats','money','phone','other']
export const MAX_TEXT = 600;
export const emptyLog: () => IncidentLog; // { enabled: false, autoDeleteDays: 30, entries: [] }
export function prune(log: IncidentLog, now: number): IncidentLog; // auto delete; 0 = never
export function addEntry(log: IncidentLog, types: LogType[], text: string, now: number, id: string): IncidentLog;
export const removeEntries: (log: IncidentLog, ids: string[]) => IncidentLog;
export const turnOff: (log: IncidentLog) => IncidentLog; // enabled false AND entries []

// shared/safety-plan.ts (lives only in SafetyData.plan, slot B)
export const READY_ITEMS = ['id', 'money', 'phone', 'medicine', 'keys', 'papers', 'clothes', 'children'] as const;
export type ReadyItem = (typeof READY_ITEMS)[number];
export interface SafetyPlan {
  person?: string; phone?: string; place?: string; codeWord?: string;
  /** The text her SMS app opens with. Empty = the code word alone. */
  message?: string; ready?: ReadyItem[]; notes?: string;
}
export function cleanPhone(raw: string | undefined): string; // digits and one leading +, 3 to 15 digits, else ''
export function planMessage(plan: SafetyPlan): string; // message, else code word, max 300 chars
export function smsHref(plan: SafetyPlan): string | null; // `sms:<phone>?body=<encoded>`; null without a number
export function toggleReady(plan: SafetyPlan, item: ReadyItem): SafetyPlan;

// shared/intent.ts (offline "Where do you want to go?" helper; opens screens only, never advice)
export const VIEW_IDS = ['home', 'breathe', 'help', 'until', 'near', 'guide', 'services', 'reporting', 'learn', 'plan', 'log',
  'report', 'mine', 'emergency', 'sms', 'alarm'] as const;
export type ViewId = (typeof VIEW_IDS)[number];
export type Words = Partial<Record<Lang, Partial<Record<ViewId, string[]>>>>;
export function normalize(s: string): string; // lower case; Ethiopic + Latin punctuation to spaces
/** Best screens first, max 3. Her language full weight, other languages half weight. */
export function matchViews(input: string, lang: Lang, words: Words): ViewId[];

// shared/ussd-menu.ts (pitch simulator data; nothing is sent)
export interface UssdNode { id: string; text: string; options?: { key: string; label: string; next: string }[]; end?: boolean }
export const USSD: Record<'en' | 'am' | 'om' | 'ti' | 'so', Record<string, UssdNode>>;
// rules (tested): same node ids in all 5 languages; every next exists; text <= 160 chars; 'talk' within 3 presses
// of 'root'; max 6 options; no harsh words. {today} and {code} are filled by the page. Neutral root name.
```

## 5. calendar-app/src module signatures

```ts
// vault/store.ts (IndexedDB in the browser, never localStorage; memory in tests)
export interface KvStore { get(key: string): Promise<Uint8Array | undefined>; put(key: string, value: Uint8Array): Promise<void> }
export function memoryStore(): KvStore & { dump(): Map<string, Uint8Array> };
export function idbStore(): KvStore;

// vault/vault.ts
export const SLOT_BYTES = 64 * 1024; // every slot padded to this, so storage shape never changes
// slot record: salt 16 | wrapIv 12 | wrappedKey 48 | dataIv 12 | data (SLOT_BYTES + 16 tag)
// keys: 'slot-a' (cover), 'slot-b' (safety), 'slot-c' (emergency PIN B2 diary), 'meta' (5 bytes: A exists, iterations)
// PBKDF2 SHA-256, iterations calibrated to about 700 ms per derivation, clamped 100 000 to 600 000
export function randomBytes(n: number): Uint8Array;
export const emptyCover: () => CoverData;   // { version: 1, items: [], notes: [] }
export const emptySafety: () => SafetyData; // { version: 1, lang: 'am' }
export const emptyDecoy: () => DecoyData;   // { version: 1, diary: [] }
export function calibrate(): Promise<number>;
export function createVault(store: KvStore, fixedIterations?: number): Vault;

// shell/guards.ts (active only while a hidden screen shows)
// lock on visibility hidden and blur; idle 60 s; quick exit on Back button, shake (25 m/s2, 3 shakes in 1.2 s), Shift x3
export function installGuards(onLock: () => void, onQuickExit: () => void): () => void; // returns uninstall
export function atLeast<T>(ms: number, work: Promise<T>): Promise<T>; // same minimum time for right and wrong PINs

// shell/id.ts
export const newId: () => string; // 16 hex chars from getRandomValues (never crypto.randomUUID)

// shell/second-pin.ts (long press on the cover title creates PIN B once)
export type LongPressStep = 'open-safety' | 'open-decoy' | 'refuse' | 'create' | 'pretend';
export function longPressStep(layer: 'none' | 'cover' | 'safety' | 'decoy', secondSet: boolean): LongPressStep;
export function memorySafety(): SafetySession; // empty space in memory only (the 'pretend' path)

// shell/theme.ts (theme is the ONLY plain localStorage value allowed)
export type ThemeChoice = 'system' | 'light' | 'dark';
export function getTheme(): ThemeChoice; export function applyTheme(choice?: ThemeChoice): void;
export function setTheme(choice: ThemeChoice): void; export const nextTheme: (c: ThemeChoice) => ThemeChoice;

// i18n/t.ts (en = content/en.json merged over inline; so.json loaded by import.meta.glob)
export const LANGS: [Lang, string][]; // am አማርኛ, om Afaan Oromoo, ti ትግርኛ, so Af Soomaali, en English
export function setLang(lang: Lang): void; // also sets <html lang>
export function getLang(): Lang;           // default 'am'
export function t(key: string): string;    // her language, else English, else the key itself
export function missingKeys(lang: Lang): string[];

// calendar/ethiopian.ts (pure, never reads the clock)
export interface EthDate { year: number; month: number /* 1..13 */; day: number }
export interface GregDate { year: number; month: number; day: number }
export function isEthLeapYear(year: number): boolean;
export function monthLength(year: number, month: number): number;
export function ethToJdn(y: number, m: number, d: number): number; export function jdnToEth(jdn: number): EthDate;
export function gregToJdn(y: number, m: number, d: number): number; export function jdnToGreg(jdn: number): GregDate;
export function fromGregorian(y: number, m: number, d: number): EthDate; export function toGregorian(y: number, m: number, d: number): GregDate;
export function weekday(y: number, m: number, d: number): number;
export function fasikaJdn(ethYear: number): number;
export type HolidayKey = 'enkutatash' | 'meskel' | 'genna' | 'timket' | 'adwa' | 'siklet' | 'fasika' | 'patriots'
  | 'downfallDerg' | 'labour' | 'eidFitr' | 'eidAdha' | 'mawlid';
export interface Holiday { key: HolidayKey; date: EthDate }
export function holidays(ethYear: number): Holiday[]; // 10 fixed + expected Islamic ones only where known

// directory/nearest.ts (optional "Use my location", asked only on tap; nothing sent)
export interface Town { name: string; region: string; level2: string; lat: number; lon: number }
export const TOWNS: Town[]; // 31 towns, coordinates still to confirm
export function km(aLat: number, aLon: number, bLat: number, bLon: number): number;
export function nearestTown(lat: number, lon: number): Town;
export function askPosition(): Promise<{ lat: number; lon: number } | null>;

// safety/alarm.ts (Web Audio loud sound)
export function alarmPlaying(): boolean;
export function startAlarm(): boolean; // false = this phone cannot play it: show plan.alarmNone
export function stopAlarm(): void;

// ussd/UssdPhone.tsx
export function todayText(now?: Date): string; // real Ethiopian date for {today}
export function nextNode(lang: UssdLang, node: UssdNode, key: string): UssdNode | null;

// api/_lib/link-code.ts (Telegram contact link codes, HMAC with LINK_SECRET env)
export function makeLinkCode(chatId: number, secret: string): Promise<string>;
export function readLinkCode(code: string, secret: string): Promise<number | null>;
// api/alert.ts: POST { codes: string[] /* max 3 */, phrase: string, place?: string } -> sends the neutral phrase; never queued or retried
// env (owner sets, never in code): TELEGRAM_BOT_TOKEN, LINK_SECRET
```

## 6. Screen components (props the shell passes)

| Component | File | Props |
|---|---|---|
| CalendarHome | src/calendar/CalendarHome.tsx | CalendarHomeProps |
| PinPad | src/pin/PinPad.tsx | PinPadProps (buttons only, numbers or 10 pictures that type letters) |
| CoverScreen | src/cover/CoverScreen.tsx | CoverScreenProps (long press title, add item door after 6 s idle) |
| DiaryScreen | src/decoy/DiaryScreen.tsx | `{ session: DecoySession, onClose }` |
| SafetySpace | src/safety/SafetySpace.tsx | SafetySpaceProps; sections `'home' 'help' 'guide' 'near' 'services' 'learn' 'log' 'report' 'sent' 'mine' 'reporting' 'until' 'emergency' 'plan'` |
| ReportForm, SentConfirm, MyReports, SyntheticBanner | src/report/ReportScreen.tsx | `{session, onSent(r: SentReport)}`, `{report, onMyReports}`, `{session, onNewReport}` |
| IncidentLogScreen | src/log/IncidentLogScreen.tsx | `{ session }` |
| AreaDirectory | src/directory/AreaDirectory.tsx | none (loads area packs on tap) |
| LearnPage, Breathing | src/safety/learn/LearnPage.tsx | `{ session, quickCards: ReactNode }`, none |
| HelpTools, SafetyPlanScreen, LoudSound | src/safety/SafetyPlan.tsx | `{session, onOpenPlan}`, `{session}`, none |
| Assistant | src/safety/Assistant.tsx | `{ onGo(id: ViewId) }` |
| EmergencyPin | src/safety/EmergencyPin.tsx | `{ session }` (Quiet PIN B2 + diary setup) |
| PartnerApp | src/partner/PartnerApp.tsx | none (partner.html) |
| UssdDemo, UssdPhone | src/ussd/UssdPhone.tsx | none, `{ lang }` (ussd.html) |
| UI parts | src/ui/parts.tsx | ActionButton, ListRow, Banner, EmptyState, StepHeader, NavBar(groups), SubTabs |

App.tsx view state (no router, URL never changes): `calendar`, `pin {purpose}`, `setup {slot, step}`, `cover {session}`, `safety {session}`, `decoy {session}`. Known drift: `Screen` and `ShellApi` in types.ts are not used by App.tsx; keep or delete together, by agreement.

## 7. Content JSON shapes (app/content)

| File | Shape |
|---|---|
| `en.json`, `am.json`, `om.json`, `ti.json`, `so.json` | flat `{ "key": "text" }`. Prefixes: `g.` guide, `svc.` services, `card.` cards, `report.`, `dir.`, `plan.`, `log.`, `learn.`, `duress.`, `area.`, `pin.`, `ask.`, `wipe.`, `safety.`, `home.`, `diary.`, `welcome.`, `theme.`, `nav.`, `setup.`, `cover.` |
| `services.json` | `ServiceEntry[]`: `{ id: "svc.7711", nameKey, phone?, verified, needs: NeedArea[] }`. Today: svc.7711, svc.991, svc.ewla, svc.osc (not verified, no phone), svc.health, svc.8044 (women's health line), svc.unhcr |
| `cards.json` | `string[]` of card ids: card.untilhelp.danger, card.pep, card.safetyplan, card.rights.marriage, card.online, card.reporting |
| `guide.json` | `GuidePack`: start `q1`; nodes q1, danger (urgent: 991, 7711), q2 (4 choices), assault, home, marriage, online, report |
| `learn/paths.json` | `{ paths: [{ id: 'a'..'g', icon, audience, lessons: [{ id: 'a1', minutes, longRun: false or 'legal' ... }] }] }` |
| `learn/<lang>.json` | flat keys: `P.a.t` path title, `P.a.d` path line; `L.a1.t` title, `L.a1.s1`..`sN` slide, `L.a1.s1x` explanation, `L.a1.story`, `L.a1.do` "you can now". Slides counted from ONE table (hers if translated, else English) |
| `learn/sources.json` | `{ sources: [{ id, title, maker, kind, url, licence, checkedOn }] }` shown as "read or watch elsewhere", copy only after a clipboard warning, never opened from B |
| `areas/<region>.json` | `{ region, packVersion, note, entries: [{ id: "area.<region>.<n>", name, type, cityOrZone, woreda, phonePublished, phoneVerified, checkedOn, costOrHours, sourceNamed, sources: string[], foundBy: string[], level2 }] }`. Phone shown only when phoneVerified with a checkedOn date |
| `places.json` | `{ regions: [{ slug, en, am, kind, level2Label, capital, level2: [{ en, am, kind, ... }] }] }` |
| `assistant-words.json` | `Words`: `{ "<lang>": { "<ViewId>": ["word", "phrase"] } }`, all 16 views in all 5 languages |
| `demo/partners.json` | `PartnerEntry[]` (synthetic demo keys) |

## 8. Network allow list (rule 2)
Her phone: `/api/partner/list` (after tap), `/api/report/send|status|withdraw` (after tap), `/api/alert` (mark + PIN A silent alert, the one exception). `/api/chat` only in ask mode, after her consent and her tap (agent-board/KIT/CHAT.md). `sms:` and `tel:` links open her own apps and are not requests. Nothing else, ever. The service worker never caches `/api/*` or `/partner*`.
Staff pages (never her phone): `partner.html` uses `/api/partner/*`; `hew.html` uses `/api/hew/login|logout|visit|cases` (api/hew/[route].ts, in memory demo store, codes and follow up times only).

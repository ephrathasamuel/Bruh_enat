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
  /** Voice notes (owner decision 5 Dec): audio stays on the phone in fixed size encrypted blocks (src/vault/voice.ts). */
  voice?: { key: string; notes: VoiceNote[] };
  /** Evidence photos (owner decision 5 Dec): shrunk on the phone, kept in fixed size encrypted blocks. */
  evidence?: { key: string; items: EvidenceItem[] };
}

export interface EvidenceItem {
  id: string;
  at: number;
  block: number;
  mime: string;
  note: string;
}

/** One recorded voice note. The audio is in block `block`, encrypted with SafetyData.voice.key. */
export interface VoiceNote {
  id: string;
  at: number;
  block: number;
  ms: number;
  mime: string;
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
  /** True if the PIN is any of hers (A, B or Quiet PIN). Opens nothing and never wipes (owner, 5 Dec: Stop needs a PIN). */
  checkPin(pin: string): Promise<boolean>;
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
  /** One tap on "My notes": a plain notes page with nothing hidden (owner 6 Dec). */
  onPlainNotes?(): void;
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

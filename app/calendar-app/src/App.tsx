// The shell: the only place screens change (ShellApi). Every PIN check gets an attempt number; lock, quick exit
// or a new attempt makes older checks open nothing (rule 16). Front pad: A opens the cover, the Quiet PIN the
// diary, PIN B gets the plain wrong message (B opens only through the cover's hidden door).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CalendarReminder, CoverSession, DecoySession, Lang, SafetySession } from '../../shared/types';
import { createVault } from './vault/vault';
import { idbStore } from './vault/store';
import { CalendarHome } from './calendar/CalendarHome';
import { PinPad } from './pin/PinPad';
import { CoverScreen } from './cover/CoverScreen';
import { DiaryScreen } from './decoy/DiaryScreen';
import { PlainNotes } from './notes/PlainNotes';
import type { Row } from './ui/EditableList';
import { SafetySpace } from './safety/SafetySpace';
import { createEvidenceStore, createVoiceStore } from './vault/voice';
import { AlarmStop } from './safety/AlarmStop';
import { emergencySign, repeatCounter } from './safety/alarm';
import { atLeast, installGuards, type Guards } from './shell/guards';
import { validPin } from './shell/second-pin';
import { quietAssist } from './shell/assist';
import { newId } from './shell/id';
import { getLang, setLang as setTLang } from './i18n/t';

const store = idbStore();
const vault = createVault(store);
const voice = createVoiceStore(store);
const evidence = createEvidenceStore(store);
const MIN_MS = 900;
const REM_KEY = 'reminders';
const NOTES_KEY = 'plain-notes';
const enc = new TextEncoder();
const dec = new TextDecoder();

type View =
  | { s: 'calendar' }
  | { s: 'plain' }
  | { s: 'pin' }
  | { s: 'setup'; slot: 'A' | 'B'; first?: string; err?: string }
  | { s: 'cover'; session: CoverSession }
  | { s: 'diary'; session: DecoySession }
  | { s: 'safety'; session: SafetySession };

export function App() {
  const [view, setView] = useState<View>({ s: 'calendar' });
  const [reminders, setReminders] = useState<CalendarReminder[]>([]);
  const [notes, setNotes] = useState<Row[]>([]);
  const [lang, setLangState] = useState<Lang>(getLang());
  const attempt = useRef(0);
  const guards = useRef<Guards | null>(null);
  const keyHit = useMemo(() => repeatCounter(), []);
  const coverRef = useRef<CoverSession | null>(null);

  const lock = useCallback(() => {
    attempt.current++;
    coverRef.current = null;
    quietAssist();
    setView({ s: 'calendar' });
  }, []);
  const quickExit = useCallback(() => {
    lock();
    history.replaceState(null, '', location.pathname);
    window.scrollTo(0, 0);
  }, [lock]);

  useEffect(() => {
    guards.current = installGuards({ onLock: lock, onQuickExit: quickExit });
    void store.get(REM_KEY).then((b) => { if (b) setReminders(JSON.parse(dec.decode(b)) as CalendarReminder[]); });
    void store.get(NOTES_KEY).then((b) => { if (b) setNotes(JSON.parse(dec.decode(b)) as Row[]); });
    return () => guards.current?.dispose();
  }, [lock, quickExit]);

  const saveReminders = (next: CalendarReminder[]) => { setReminders(next); void store.put(REM_KEY, enc.encode(JSON.stringify(next))); };
  const saveNotes = (next: Row[]) => { setNotes(next); void store.put(NOTES_KEY, enc.encode(JSON.stringify(next))); };
  const changeLang = (l: Lang) => { setTLang(l); setLangState(l); };

  const openNotes = async () => { setView((await vault.hasCoverPin()) ? { s: 'pin' } : { s: 'setup', slot: 'A' }); };

  const unlock = async (pin: string): Promise<'ok' | 'wrong'> => {
    const mine = ++attempt.current;
    const r = await atLeast(vault.unlock(pin), MIN_MS);
    if (mine !== attempt.current) return 'wrong'; // locked or a newer try meanwhile: open nothing
    if (r.layer === 'cover') { coverRef.current = r; setView({ s: 'cover', session: r }); return 'ok'; }
    if (r.layer === 'decoy') { setView({ s: 'diary', session: r }); return 'ok'; }
    return 'wrong'; // 'none' and PIN B look the same here
  };

  const setup = async (slot: 'A' | 'B', first: string | undefined, pin: string): Promise<'ok' | 'wrong'> => {
    const back = (err: string) => { setView({ s: 'setup', slot, err }); return 'wrong' as const; };
    if (!validPin(slot, pin)) return back('setup.short');
    if (!first) { setView({ s: 'setup', slot, first: pin }); return 'ok'; }
    if (first !== pin) return back('setup.mismatch');
    const mine = ++attempt.current;
    try { await vault.setPin(slot, pin); } catch { return back('setup.inuse'); }
    if (mine !== attempt.current) return 'wrong';
    if (slot === 'A') return unlock(pin);
    const cover = coverRef.current;
    if (cover) { const d = await cover.read(); await cover.write({ ...d, secondSet: true }); setView({ s: 'cover', session: cover }); }
    return 'ok';
  };

  const secretTry = async (pin: string): Promise<boolean> => {
    const mine = ++attempt.current;
    const s = await atLeast(vault.openSafetyOnly(pin), MIN_MS);
    if (!s || mine !== attempt.current) return false;
    coverRef.current = null;
    setView({ s: 'safety', session: s });
    return true;
  };

  const longPress = async () => {
    const cover = coverRef.current;
    if (!cover || (await cover.read()).secondSet) return; // B is created once; later presses do nothing
    setView({ s: 'setup', slot: 'B' });
  };

  let screen;
  switch (view.s) {
    case 'calendar':
      screen = <CalendarHome reminders={reminders} lang={lang} onLangChange={changeLang}
        onAddReminder={(r) => saveReminders([...reminders, { ...r, id: newId() }])}
        onDeleteReminder={(id) => saveReminders(reminders.filter((r) => r.id !== id))}
        onNotesRequested={() => void openNotes()} onPlainNotes={() => setView({ s: 'plain' })} onMarkTouched={() => undefined} />;
      break;
    case 'plain':
      screen = <PlainNotes rows={notes} onChange={saveNotes} onExit={lock} />;
      break;
    case 'pin':
      screen = <PinPad purpose="notes" onSubmit={unlock} onCancel={lock}
        onKeyTap={(k) => { if (keyHit(k)) { lock(); emergencySign(); } }} />;
      break;
    case 'setup':
      screen = <PinPad key={`${view.slot}${view.first ? 2 : 1}`} purpose="notes" errorKey={view.err ?? null}
        titleKey={view.first ? 'setup.again' : view.slot === 'A' ? 'setup.a1' : 'setup.b1'}
        onSubmit={(p) => setup(view.slot, view.first, p)}
        onCancel={() => (view.slot === 'B' && coverRef.current ? setView({ s: 'cover', session: coverRef.current }) : lock())} />;
      break;
    case 'cover':
      screen = <CoverScreen session={view.session} onExit={lock} onTitleLongPress={() => void longPress()} onSecretTry={secretTry} />;
      break;
    case 'diary':
      screen = <DiaryScreen session={view.session} onExit={lock} />;
      break;
    case 'safety':
      screen = <SafetySpace session={view.session} voice={voice} evidence={evidence} onLock={lock} onQuickExit={quickExit} onWiped={lock} lang={lang} onLangChange={changeLang}
        expectLeave={() => guards.current?.expectLeave()} />;
      break;
  }
  return <>{screen}<AlarmStop vault={vault} /></>;
}

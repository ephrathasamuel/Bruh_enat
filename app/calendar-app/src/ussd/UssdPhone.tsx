import { useEffect, useRef, useState, type FormEvent } from 'react';
import { makeCode } from '../../../shared/report';
import { verifiedPhones, type ChatService } from '../../../shared/chat/retrieve';
import { contactStep, fillScreen, lookupNode, SCREEN_MS, SHORT_CODE, verifiedReferralText, type UssdLang, type UssdMenus, type UssdNode } from './session';
import './ussd.css';
import { PageTools } from '../ui/PageTools';
import { STAFF_TOOL_WORDS } from '../ui/staff-tool-words';

export { todayText } from './session';
export type { UssdLang } from './session';

const sources = import.meta.glob<{ USSD: UssdMenus }>('../../../shared/ussd-menu.ts', { eager: true });
const menus = Object.values(sources)[0]?.USSD;
const directories = import.meta.glob<{ default: ChatService[] }>('../../../content/services.json', { eager: true });
const allowedNumbers = verifiedPhones(Object.values(directories)[0]?.default ?? []);

const strings = {
  title: 'USSD prototype',
  licence: 'Prototype. A live service would need a licensed short code via Ethio Telecom. No calls or messages are sent.',
  synthetic: 'Use fictional information only.',
  language: 'Menu language',
  missing: 'The translated menu is not available in this build.',
  referralsUnavailable: 'No checked phone numbers are available in this demo menu.',
  prompt: 'Dial *123# to open the demo menu.',
  entry: 'Dial code, menu option, or demo number',
  submit: 'Send',
  end: 'End session',
  again: 'Start again',
  expired: 'This session expired. Dial again to continue.',
  invalidCode: 'Enter the demo code *123#.',
  invalidOption: 'Choose one of the options on the screen.',
};

function t(key: keyof typeof strings) { return strings[key]; }

const languageNames: { code: UssdLang; name: string }[] = [
  { code: 'am', name: 'አማርኛ' }, { code: 'om', name: 'Afaan Oromoo' },
  { code: 'ti', name: 'ትግርኛ' }, { code: 'so', name: 'Soomaali' }, { code: 'en', name: 'English' },
];
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

type PhoneSession = { node: UssdNode; deadline: number; reference: string };

export function nextNode(lang: UssdLang, node: UssdNode, key: string): UssdNode | null {
  const menu = menus?.[lang];
  return menu ? lookupNode(menu, node, key) : null;
}

export function UssdPhone({ lang }: { lang: UssdLang }) {
  const menu = menus?.[lang];
  const [input, setInput] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState<PhoneSession | null>(null);
  const [finished, setFinished] = useState(false);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const deadline = phone?.deadline;

  useEffect(() => {
    if (deadline === undefined) return;
    function expire() {
      if (deadline === undefined || Date.now() < deadline) return;
      setPhone((active) => active?.deadline === deadline ? null : active);
      setFinished(false);
      setInput('');
      setNotice(t('expired'));
    }
    const timer = window.setTimeout(expire, Math.max(0, deadline - Date.now()));
    document.addEventListener('visibilitychange', expire);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', expire);
    };
  }, [deadline]);

  function restart() {
    setPhone(null);
    setFinished(false);
    setInput('');
    setNotice('');
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = input.trim();
    if (!menu?.root || finished) return;
    if (phone && Date.now() >= phone.deadline) {
      setPhone(null);
      setInput('');
      setNotice(t('expired'));
      return;
    }
    if (!phone && typed !== SHORT_CODE) {
      setNotice(t('invalidCode'));
      return;
    }
    if (!phone) {
      setPhone({ node: menu.root, reference: makeCode(), deadline: Date.now() + SCREEN_MS });
      setInput('');
      setNotice('');
      return;
    }
    const next = contactStep(menu, phone.node, typed, contact);
    if (!next) {
      setNotice(t('invalidOption'));
      return;
    }
    setContact(next.contact);
    setPhone({ ...phone, node: next.node, deadline: Date.now() + SCREEN_MS });
    setFinished(Boolean(next.node.end) && !['contact', 'contact_bad', 'contact_has'].includes(next.node.id));
    setInput('');
    setNotice('');
  }

  if (!menu?.root) return <p role="status">{t('missing')}</p>;

  const screenText = phone?.node.id === 'talk' ? verifiedReferralText(phone.node.text, allowedNumbers) : phone?.node.text;
  return <div className="ussd-phone">
    <p className="ussd-screen" role="status" lang={screenText ? lang : 'en'}>
      {phone ? (screenText ? fillScreen(screenText, phone.reference, contact) : t('referralsUnavailable')) : t('prompt')}
    </p>
    {notice && <p className="ussd-notice" role="status">{notice}</p>}
    {finished ? <button type="button" onClick={restart}>{t('again')}</button> :
      <form onSubmit={submit}>
        <label htmlFor="ussd-entry">{t('entry')}</label>
        <input id="ussd-entry" ref={inputRef} value={input} maxLength={13} inputMode={phone ? 'numeric' : 'tel'}
          autoComplete="off" autoCorrect="off" spellCheck={false}
          onChange={(event) => setInput(event.target.value.replace(/[^0-9*#]/g, ''))} />
        <div className="ussd-keypad">
          {keys.map((key) => <button type="button" key={key} onClick={() => setInput((value) => (value + key).slice(0, 13))}>{key}</button>)}
        </div>
        <div className="ussd-actions">
          <button type="submit" disabled={!input}>{t('submit')}</button>
          <button type="button" onClick={restart}>{t('end')}</button>
        </div>
      </form>}
  </div>;
}

export function UssdDemo() {
  const [lang, setLang] = useState<UssdLang>('en');
  return <main className="ussd-demo">
    <div className="staff-top"><h1>{t('title')}</h1><PageTools words={STAFF_TOOL_WORDS.en} /></div>
    <p>{t('licence')}</p>
    <p>{t('synthetic')}</p>
    <label htmlFor="ussd-language">{t('language')}</label>
    <select id="ussd-language" value={lang} onChange={(event) => setLang(event.target.value as UssdLang)}>
      {languageNames.map(({ code, name }) => <option key={code} lang={code} value={code}>{name}</option>)}
    </select>
    <UssdPhone key={lang} lang={lang} />
  </main>;
}

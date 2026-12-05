import { setAboutLang } from '../ui/about';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { onAssistLang, savedAssistLang } from '../shell/assist';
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

// Page words in every menu language (owner 5 Dec): the page and the phone menu change together.
const pageWords: Record<UssdLang, Record<keyof typeof strings, string>> = {
  en: strings,
  am: {
    title: 'የUSSD ሙከራ',
    licence: 'ሙከራ ብቻ። እውነተኛ አገልግሎት ከኢትዮ ቴሌኮም ፈቃድ ያለው አጭር ቁጥር ያስፈልገዋል። ጥሪም መልእክትም አይላክም።',
    synthetic: 'ልብ ወለድ መረጃ ብቻ ይጠቀሙ።',
    language: 'የምናሌ ቋንቋ',
    missing: 'የተተረጎመው ምናሌ በዚህ ስሪት ውስጥ የለም።',
    referralsUnavailable: 'በዚህ ማሳያ ምናሌ ውስጥ የተረጋገጠ ስልክ ቁጥር የለም።',
    prompt: 'የማሳያ ምናሌውን ለመክፈት *123# ይደውሉ።',
    entry: 'የመደወያ ኮድ፣ የምናሌ ምርጫ ወይም የማሳያ ቁጥር',
    submit: 'ላክ',
    end: 'ክፍለ ጊዜውን ጨርስ',
    again: 'እንደገና ጀምር',
    expired: 'ክፍለ ጊዜው አልቋል። ለመቀጠል እንደገና ይደውሉ።',
    invalidCode: 'የማሳያ ኮዱን *123# ያስገቡ።',
    invalidOption: 'በማያ ገጹ ላይ ካሉት ምርጫዎች አንዱን ይምረጡ።',
  },
  om: {
    title: 'Fakkeenya USSD',
    licence: 'Fakkeenya qofa. Tajaajilli dhugaa koodii gabaabaa hayyama Itiyoo Telekoom qabu barbaada. Bilbilli ykn ergaan hin ergamu.',
    synthetic: 'Odeeffannoo fakkeessaa qofa fayyadami.',
    language: 'Afaan baafataa',
    missing: 'Baafanni hiikame kun gulaallii kana keessa hin jiru.',
    referralsUnavailable: 'Baafata fakkeenyaa kana keessa lakkoofsi bilbilaa mirkanaa’e hin jiru.',
    prompt: 'Baafata fakkeenyaa banuuf *123# bilbili.',
    entry: 'Koodii bilbilaa, filannoo baafataa ykn lakkoofsa fakkeenyaa',
    submit: 'Ergi',
    end: 'Yeroo xumuri',
    again: 'Irra deebi’ii jalqabi',
    expired: 'Yeroon kun xumurameera. Itti fufuuf irra deebi’ii bilbili.',
    invalidCode: 'Koodii fakkeenyaa *123# galchi.',
    invalidOption: 'Filannoowwan fuula irra jiran keessaa tokko filadhu.',
  },
  ti: {
    title: 'ፈተነ USSD',
    licence: 'ፈተነ ጥራይ። ሓቀኛ ኣገልግሎት ካብ ኢትዮ ቴሌኮም ፍቓድ ዘለዎ ሓጺር ቁጽሪ የድልዮ። ጻውዒት ወይ መልእኽቲ ኣይለኣኽን።',
    synthetic: 'ልብ ወለድ ሓበሬታ ጥራይ ተጠቐሙ።',
    language: 'ቋንቋ ዝርዝር',
    missing: 'እቲ ዝተተርጎመ ዝርዝር ኣብዚ ስሪት የለን።',
    referralsUnavailable: 'ኣብዚ ናይ መርኣያ ዝርዝር ዝተረጋገጸ ቁጽሪ ተሌፎን የለን።',
    prompt: 'ናይ መርኣያ ዝርዝር ንምኽፋት *123# ደውሉ።',
    entry: 'ኮድ መደወሊ፣ ምርጫ ዝርዝር ወይ ናይ መርኣያ ቁጽሪ',
    submit: 'ስደድ',
    end: 'ግዜ ኣብቅዕ',
    again: 'እንደገና ጀምር',
    expired: 'እዚ ግዜ ተወዲኡ። ንምቕጻል እንደገና ደውሉ።',
    invalidCode: 'ናይ መርኣያ ኮድ *123# ኣእትዉ።',
    invalidOption: 'ካብቶም ኣብ ስክሪን ዘለዉ ምርጫታት ሓደ ምረጹ።',
  },
  so: {
    title: 'Tijaabada USSD',
    licence: 'Tijaabo keliya. Adeeg dhab ah wuxuu u baahan yahay koodh gaaban oo shati ka haysta Ethio Telecom. Wax wicitaan ah ama fariin ah lama dirayo.',
    synthetic: 'Isticmaal macluumaad khayaali ah oo keliya.',
    language: 'Luqadda liiska',
    missing: 'Liiska la turjumay kuma jiro noocan.',
    referralsUnavailable: 'Liiskan tusaalaha ah kuma jiraan lambarro taleefan oo la hubiyay.',
    prompt: 'Wac *123# si aad u furto liiska tusaalaha.',
    entry: 'Koodka wacitaanka, doorashada liiska ama lambarka tusaalaha',
    submit: 'Dir',
    end: 'Dhammee fadhiga',
    again: 'Dib u bilow',
    expired: 'Fadhigan wuu dhacay. Mar kale wac si aad u sii wadato.',
    invalidCode: 'Geli koodka tusaalaha *123#.',
    invalidOption: 'Dooro mid ka mid ah doorashooyinka shaashadda.',
  },
};

function t(lang: UssdLang, key: keyof typeof strings) { return pageWords[lang][key]; }

const languageNames: { code: UssdLang; name: string }[] = [
  { code: 'am', name: 'አማርኛ' }, { code: 'om', name: 'Afaan Oromoo' },
  { code: 'ti', name: 'ትግርኛ' }, { code: 'so', name: 'Soomaali' }, { code: 'en', name: 'English' },
];
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
// Language inside the phone menu too (owner 6 Dec): root option 4 opens a language list, like a real USSD menu.
const LANG_WORD: Record<UssdLang, string> = { en: 'Language', am: 'ቋንቋ', om: 'Afaan', ti: 'ቋንቋ', so: 'Luqadda' };
const DELETE_ONE: Record<UssdLang, string> = { en: 'Delete one', am: 'አንድ አጥፋ', om: 'Tokko haqi', ti: 'ሓደ ደምስስ', so: 'Mid tirtir' };
const langNode = (lang: UssdLang): UssdNode => ({
  id: 'language', text: [LANG_WORD[lang], ...languageNames.map((l, i) => `${i + 1} ${l.name}`), '0 ←'].join('\n'),
});
const withLanguage = (root: UssdNode, lang: UssdLang): UssdNode => ({ ...root, text: `${root.text}\n4 ${LANG_WORD[lang]}` });
// A language chosen in the phone menu opens the new menu at once (the page re-creates the phone for the new language).
let reopen = false;

type PhoneSession = { node: UssdNode; deadline: number; reference: string };

export function nextNode(lang: UssdLang, node: UssdNode, key: string): UssdNode | null {
  const menu = menus?.[lang];
  return menu ? lookupNode(menu, node, key) : null;
}

export function UssdPhone({ lang, onLang }: { lang: UssdLang; onLang?(l: UssdLang): void }) {
  const menu = menus?.[lang];
  const [input, setInput] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState<PhoneSession | null>(() => {
    if (!reopen || !menu?.root) return null;
    reopen = false;
    return { node: menu.root, reference: makeCode(), deadline: Date.now() + SCREEN_MS };
  });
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
      setNotice(t(lang, 'expired'));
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
      setNotice(t(lang, 'expired'));
      return;
    }
    if (!phone && typed !== SHORT_CODE) {
      setNotice(t(lang, 'invalidCode'));
      return;
    }
    if (!phone) {
      setPhone({ node: menu.root, reference: makeCode(), deadline: Date.now() + SCREEN_MS });
      setInput('');
      setNotice('');
      return;
    }
    if (phone.node.id === 'root' && typed === '4') {
      setPhone({ ...phone, node: langNode(lang), deadline: Date.now() + SCREEN_MS });
      setInput(''); setNotice('');
      return;
    }
    if (phone.node.id === 'language') {
      if (typed === '0') { setPhone({ ...phone, node: menu.root, deadline: Date.now() + SCREEN_MS }); setInput(''); setNotice(''); return; }
      const picked = languageNames[Number(typed) - 1];
      if (!picked) { setNotice(t(lang, 'invalidOption')); return; }
      setInput(''); setNotice('');
      if (picked.code === lang) { setPhone({ ...phone, node: menu.root, deadline: Date.now() + SCREEN_MS }); return; }
      reopen = true;
      onLang?.(picked.code);
      return;
    }
    const next = contactStep(menu, phone.node, typed, contact);
    if (!next) {
      setNotice(t(lang, 'invalidOption'));
      return;
    }
    setContact(next.contact);
    setPhone({ ...phone, node: next.node, deadline: Date.now() + SCREEN_MS });
    setFinished(Boolean(next.node.end) && !['contact', 'contact_bad', 'contact_has'].includes(next.node.id));
    setInput('');
    setNotice('');
  }

  if (!menu?.root) return <p role="status">{t(lang, 'missing')}</p>;

  const screenText = phone?.node.id === 'talk' ? verifiedReferralText(phone.node.text, allowedNumbers)
    : phone?.node.id === 'root' ? withLanguage(phone.node, lang).text : phone?.node.text;
  return <div className="ussd-phone">
    <p className="ussd-screen" role="status" lang={lang}>
      {phone ? (screenText ? fillScreen(screenText, phone.reference, contact) : t(lang, 'referralsUnavailable')) : t(lang, 'prompt')}
    </p>
    {notice && <p className="ussd-notice" role="status">{notice}</p>}
    {finished ? <button type="button" onClick={restart}>{t(lang, 'again')}</button> :
      <form onSubmit={submit}>
        <label htmlFor="ussd-entry">{t(lang, 'entry')}</label>
        <input id="ussd-entry" ref={inputRef} value={input} maxLength={13} inputMode={phone ? 'numeric' : 'tel'}
          autoComplete="off" autoCorrect="off" spellCheck={false}
          onChange={(event) => setInput(event.target.value.replace(/[^0-9*#]/g, ''))} />
        <div className="ussd-keypad">
          {keys.map((key) => <button type="button" key={key} onClick={() => setInput((value) => (value + key).slice(0, 13))}>{key}</button>)}
        </div>
        <div className="ussd-actions">
          <button type="button" className="ussd-del" onClick={() => setInput((value) => value.slice(0, -1))} disabled={!input} aria-label={DELETE_ONE[lang]}>⌫</button>
          <button type="submit" disabled={!input}>{t(lang, 'submit')}</button>
          <button type="button" onClick={restart}>{t(lang, 'end')}</button>
        </div>
      </form>}
  </div>;
}

export function UssdDemo() {
  const [lang, setLang] = useState<UssdLang>(() => savedAssistLang() ?? 'en');
  useEffect(() => onAssistLang((l) => setLang(l)), []); // follow the accessibility bar's language setting
  useEffect(() => setAboutLang(lang), [lang]);
  const langs = languageNames.map(({ code, name }) => [code, name] as const);
  return <main className="ussd-demo" lang={lang}>
    <div className="staff-top"><h1>{t(lang, 'title')}</h1><PageTools words={STAFF_TOOL_WORDS[lang]} lang={lang} langs={langs} onLang={(l) => setLang(l)} /></div>
    <p>{t(lang, 'licence')}</p>
    <p>{t(lang, 'synthetic')}</p>
    <UssdPhone key={lang} lang={lang} onLang={setLang} />
  </main>;
}

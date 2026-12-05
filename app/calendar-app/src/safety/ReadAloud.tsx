// Read aloud with the phone's own voices only (no network). Says so when the phone has no voice for the language.
import { useEffect, useState } from 'react';
import { getLang, t } from '../i18n/t';

const TAG: Record<string, string> = { am: 'am', om: 'om', ti: 'ti', so: 'so', en: 'en' };
export function ReadAloud({ text }: { text: () => string }) {
  const [msg, setMsg] = useState('');
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const read = () => {
    const s = window.speechSynthesis;
    const v = s?.getVoices().find((x) => x.lang.toLowerCase().startsWith(TAG[getLang()]) && x.localService);
    if (!s || !v) { setMsg(t('speak.none')); return; }
    s.cancel();
    const u = new SpeechSynthesisUtterance(text());
    u.voice = v; u.lang = v.lang;
    s.speak(u);
    setMsg('');
  };
  return <><button type="button" onClick={read}>{t('speak.button')}</button><span role="status">{msg}</span></>;
}

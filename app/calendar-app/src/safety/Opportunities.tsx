// Opportunities in Money and work (owner 5 Dec): hints, a voucher code for free course seats, and a bank women's desk
// callback she prepares herself. Demo only: nothing leaves the phone, nothing is saved, and there is never a payment
// inside the app (payment receipts could give her away). Partners and the real flow are described on guide.html.
import { useState, type FormEvent } from 'react';
import { t } from '../i18n/t';

const DEMO_CODE = 'SEAT-DEMO';
const field = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

export function Opportunities() {
  const [code, setCode] = useState('');
  const [codeNote, setCodeNote] = useState('');
  const [phone, setPhone] = useState('');
  const [time, setTime] = useState('');
  const [callNote, setCallNote] = useState('');

  const useCode = (e: FormEvent) => {
    e.preventDefault();
    setCodeNote(code.trim().toUpperCase() === DEMO_CODE ? t('opp.codeOk') : t('opp.codeUnknown'));
  };
  const askCall = (e: FormEvent) => {
    e.preventDefault();
    setCallNote(/^[0-9]{9,13}$/.test(phone) && time ? t('opp.callReady') : t('opp.callCheck'));
  };

  return (
    <>
      <h2>{t('opp.title')}</h2>
      <ol>{[1, 2, 3].map((i) => <li key={i}>{t(`opp.hint${i}`)}</li>)}</ol>

      <h3>{t('biz.title')}</h3>
      <p>{t('biz.text')}</p>
      <ul className="places">
        {[1, 2, 3, 4, 5].map((i) => (
          <li key={i} className="place card"><div><strong>{t(`biz.i${i}`)}</strong><span className="place-note">{t(`biz.h${i}`)}</span></div></li>
        ))}
      </ul>
      <p className="what">{t('biz.tip')}</p>

      <h3>{t('opp.courseTitle')}</h3>
      <p>{t('opp.courseText')}</p>
      <form className="row" onSubmit={useCode}>
        <label htmlFor="opp-code">{t('opp.codeLabel')}</label>
        <input id="opp-code" value={code} maxLength={20} onChange={(e) => setCode(e.target.value)} {...field} />
        <button type="submit">{t('opp.codeUse')}</button>
      </form>
      {codeNote && <p role="status">{codeNote}</p>}

      <h3>{t('opp.callTitle')}</h3>
      <p>{t('opp.callText')}</p>
      <form className="opp-call" onSubmit={askCall}>
        <label htmlFor="opp-phone">{t('opp.phoneLabel')}</label>
        <input id="opp-phone" inputMode="numeric" value={phone} maxLength={13} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} {...field} />
        <label htmlFor="opp-time">{t('opp.timeLabel')}</label>
        <select id="opp-time" value={time} onChange={(e) => setTime(e.target.value)}>
          <option value="">{t('opp.timePick')}</option>
          <option value="morning">{t('opp.morning')}</option>
          <option value="afternoon">{t('opp.afternoon')}</option>
          <option value="evening">{t('opp.evening')}</option>
        </select>
        <button type="submit">{t('opp.callButton')}</button>
      </form>
      {callNote && <p role="status">{callNote}</p>}
      <p className="what">{t('opp.noPay')}</p>
    </>
  );
}

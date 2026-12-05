// My plan (Phase 7): her person, code word, message, safe place, things ready, notes. Only in SafetyData.plan.
// "Send a message" opens HER SMS app with the text filled in; she presses send (rule 6).
import { useState } from 'react';
import type { SafetyPlan } from '../../../shared/safety-plan';
import { cleanPhone, planMessage, READY_ITEMS, smsHref, toggleReady } from '../../../shared/safety-plan';
import type { SafetyScreenProps } from './screen-props';
import { emergencySign } from './alarm';
import { t } from '../i18n/t';

/** "Send a message to <name>" for the home screen. Nothing when no person or no valid phone yet. */
export function SendToPerson({ plan, expectLeave }: { plan?: SafetyPlan; expectLeave(): void }) {
  const phone = plan?.phone ? cleanPhone(plan.phone) : null;
  if (!phone) return null;
  return (
    <p className="card">
      <a className="call" href={smsHref(phone, planMessage(plan!))} onClick={expectLeave}>
        {t('plan.sendTo', { name: plan?.person?.trim() || t('plan.myPerson') })}
      </a>
      <span>{t('plan.smsNote')}</span>
    </p>
  );
}

export function SafetyPlanScreen({ data, onData, expectLeave }: SafetyScreenProps) {
  const [plan, setPlan] = useState<SafetyPlan>(data.plan ?? {});
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');
  const set = (p: SafetyPlan) => { setPlan(p); setDirty(true); setMsg(''); };
  const phoneOk = !plan.phone || cleanPhone(plan.phone) !== null;
  const save = async () => {
    if (!phoneOk) return;
    try { await onData({ ...data, plan }); setDirty(false); setMsg(t('plan.saved')); } catch { setMsg(t('evidence.failed')); }
  };
  const text = (key: keyof SafetyPlan, label: string, hint?: string, area = false) => {
    const id = `plan-${key}`;
    const value = (plan[key] as string | undefined) ?? '';
    const describedBy = hint ? `${id}-h` : undefined;
    const change = (e: { target: { value: string } }) => set({ ...plan, [key]: e.target.value });
    return (
      <div className="field">
        <label htmlFor={id}>{t(label)}</label>
        {area
          ? <textarea id={id} rows={3} value={value} aria-describedby={describedBy} onChange={change} autoComplete="off" autoCorrect="off" spellCheck={false} />
          : <input id={id} value={value} aria-describedby={describedBy} onChange={change} autoComplete="off" autoCorrect="off" spellCheck={false} inputMode={key === 'phone' ? 'tel' : undefined} />}
        {hint && <small id={`${id}-h`}>{t(hint)}</small>}
      </div>
    );
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <p>{t('plan.intro')}</p>
      <h2>{t('plan.personTitle')}</h2>
      {text('person', 'plan.person')}
      {text('phone', 'plan.phone')}
      {!phoneOk && <p role="alert">{t('plan.phoneBad')}</p>}
      {text('codeWord', 'plan.codeWord', 'plan.codeWordHelp')}
      {text('message', 'plan.message', 'plan.messageHint', true)}
      <SendToPerson plan={dirty ? undefined : data.plan} expectLeave={expectLeave} />
      <h2>{t('plan.placeTitle')}</h2>
      {text('place', 'plan.place')}
      <h2 id="plan-ready-h" className="section-title">{t('plan.ready')}</h2>
      <fieldset aria-labelledby="plan-ready-h" className="after-title">
        {READY_ITEMS.map((item) => (
          <label key={item} className="check">
            <input type="checkbox" checked={plan.ready?.includes(item) ?? false} onChange={() => set(toggleReady(plan, item))} />
            {t(`plan.item.${item}`)}
          </label>
        ))}
      </fieldset>
      {text('notes', 'plan.notes', undefined, true)}
      <div className="row">
        <button type="submit" className="primary" disabled={!phoneOk}>{t('plan.save')}</button>
        <span role="status">{dirty ? t('plan.unsaved') : msg}</span>
      </div>
      <h2>{t('plan.alarm')}</h2>
      <p>{t('plan.alarmSub')}</p>
      <button type="button" onClick={emergencySign}>{t('plan.alarm')}</button>
      <h2>{t('plan.sosTitle')}</h2>
      <p>{t('plan.sosText')}</p>
    </form>
  );
}

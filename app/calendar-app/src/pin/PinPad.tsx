// PIN entry with buttons only (rule 9). Same message for every wrong PIN. Digits and Backspace keys work too.
import { useEffect, useRef, useState } from 'react';
import type { PinPadProps } from '../../../shared/types';
import { t } from '../i18n/t';

interface Props extends PinPadProps { titleKey?: string; onKeyTap?(key: string): void; errorKey?: string | null; noCancel?: boolean }

export function PinPad({ onSubmit, onCancel, titleKey = 'pin.title', onKeyTap, errorKey, noCancel }: Props) {
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); setPin(''); }, [titleKey]);
  useEffect(() => { if (errorKey) setMsg(errorKey); }, [errorKey]);

  const press = (k: string) => {
    if (busy) return;
    onKeyTap?.(k);
    setMsg(null);
    if (k === 'del') setPin((p) => p.slice(0, -1));
    else if (k === 'ok') void submit();
    else setPin((p) => (p.length < 12 ? p + k : p));
  };
  const submit = async () => {
    if (!pin) return;
    setBusy(true);
    const r = await onSubmit(pin);
    setBusy(false);
    setPin('');
    if (r === 'wrong') setMsg('pin.wrong');
  };
  const latest = useRef(press);
  latest.current = press;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) latest.current(e.key);
      else if (e.key === 'Backspace') latest.current('del');
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) latest.current('ok');
      else if (e.key === 'Escape' && !noCancel) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, noCancel]);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
  return (
    <section className="screen pin" aria-labelledby="pin-h">
      <h1 id="pin-h" ref={h1} tabIndex={-1}>{t(titleKey)}</h1>
      <p className="dots" aria-hidden="true">{pin.length ? '●'.repeat(pin.length) : '\u00a0'}</p>
      <p className="sr" aria-live="polite">{t('pin.count', { n: pin.length })}</p>
      <p role="status" className="msg">{busy ? t('pin.wait') : msg ? t(msg) : ''}</p>
      <div className="pad">
        {keys.map((k) => (
          <button key={k} type="button" className={k === 'ok' ? 'primary' : undefined} onClick={() => press(k)} disabled={busy}
            aria-label={k === 'del' ? t('pin.del') : k === 'ok' ? t('pin.ok') : undefined}>
            {k === 'del' ? '⌫' : k === 'ok' ? t('pin.ok') : k}
          </button>
        ))}
      </div>
      {!noCancel && <button type="button" className="link" onClick={onCancel}>{t('pin.cancel')}</button>}
    </section>
  );
}

// Full screen loud sound. Owner, 5 Dec: Stop needs one of her PINs (A, B or the Quiet PIN), so someone grabbing
// the phone cannot just tap it away. A PIN here opens nothing and never wipes. Before she has any PIN, a plain
// Stop button. The sound is made on the phone (Web Audio), no files, no network.
import { useEffect, useRef, useState } from 'react';
import type { Vault } from '../../../shared/types';
import { ALARM_EVENT } from './alarm';
import { PinPad } from '../pin/PinPad';
import { atLeast } from '../shell/guards';
import { t } from '../i18n/t';

export function AlarmStop({ vault }: { vault: Vault }) {
  const [on, setOn] = useState(false);
  const [needPin, setNeedPin] = useState(true);
  const ctx = useRef<AudioContext | null>(null);
  const timer = useRef(0);
  const btn = useRef<HTMLButtonElement>(null);
  const stop = () => { clearInterval(timer.current); void ctx.current?.close(); ctx.current = null; setOn(false); };
  useEffect(() => {
    const start = () => {
      if (ctx.current) return;
      const c = new AudioContext(); ctx.current = c;
      const o = c.createOscillator(); const g = c.createGain();
      o.type = 'square'; g.gain.value = 1; o.connect(g).connect(c.destination); o.start();
      let up = true;
      timer.current = window.setInterval(() => { o.frequency.setTargetAtTime(up ? 1400 : 700, c.currentTime, 0.05); up = !up; }, 350);
      setOn(true);
      void vault.hasCoverPin().then(setNeedPin);
    };
    window.addEventListener(ALARM_EVENT, start);
    return () => { window.removeEventListener(ALARM_EVENT, start); stop(); };
  }, [vault]);
  useEffect(() => { if (on && !needPin) btn.current?.focus(); }, [on, needPin]);
  if (!on) return null;
  return (
    <div className="alarm" role="alertdialog" aria-labelledby={needPin ? 'pin-h' : 'alarm-h'} aria-modal="true">
      {needPin ? (
        <PinPad purpose="notes" titleKey="alarm.pin" noCancel onCancel={() => undefined}
          onSubmit={async (pin) => { if (await atLeast(vault.checkPin(pin), 600)) { stop(); return 'ok'; } return 'wrong'; }} />
      ) : (
        <>
          <h1 id="alarm-h">{t('alarm.title')}</h1>
          <button ref={btn} type="button" className="primary big" onClick={stop}>{t('alarm.stop')}</button>
        </>
      )}
    </div>
  );
}

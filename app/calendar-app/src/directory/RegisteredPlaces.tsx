// Approved and requalified synthetic places joined in the registry.
// The request is made only when she explicitly taps the load button.
import { useState } from 'react';
import { t } from '../i18n/t';

interface PublicPlace {
  id: string;
  name: string;
  region: string;
  zone: string;
  addressNote: string;
  hours: string;
  languages: string[];
  services: string[];
  contactPhone: string;
  focalRole: string;
  requalifyBy: string;
}

type Load =
  | { state: 'idle' }
  | { state: 'busy' }
  | { state: 'fail' }
  | { state: 'done'; places: PublicPlace[] };

function expectLeave(): void {
  // Give the browser time to hand focus to her calling app without clearing this page.
  if (typeof document !== 'undefined') {
    document.body.dataset.leaveGrace = '20000';
  }
}

export function RegisteredPlaces({ region, zone }: { region: string; zone?: string | null }) {
  const [load, setLoad] = useState<Load>({ state: 'idle' });

  const loadPlaces = (): void => {
    setLoad({ state: 'busy' });
    const query = new URLSearchParams({ region });
    if (zone) query.set('zone', zone);

    fetch(`/api/registry/places?${query.toString()}`, { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<{ places?: PublicPlace[] }>;
      })
      .then((body) => setLoad({ state: 'done', places: body.places ?? [] }))
      .catch(() => setLoad({ state: 'fail' }));
  };

  return (
    <section className="registered-places">
      <h3>{t('dir.reg.title')}</h3>
      <p>{t('dir.reg.what')}</p>

      {(load.state === 'idle' || load.state === 'fail') && (
        <button type="button" onClick={loadPlaces}>
          {t(load.state === 'fail' ? 'dir.reg.retry' : 'dir.reg.show')}
        </button>
      )}

      {load.state === 'busy' && <p role="status">{t('dir.reg.busy')}</p>}
      {load.state === 'fail' && <p role="status">{t('dir.reg.fail')}</p>}
      {load.state === 'done' && load.places.length === 0 && <p role="status">{t('dir.reg.none')}</p>}

      {load.state === 'done' && load.places.length > 0 && (
        <ul>
          {load.places.map((place) => (
            <li key={place.id}>
              <strong>{place.name}</strong>
              <span>{[place.zone, place.addressNote].filter(Boolean).join(' · ')}</span>
              <span>{place.hours}</span>
              {place.contactPhone && (
                <a
                  href={`tel:${place.contactPhone.replace(/[^\d+]/g, '')}`}
                  onClick={expectLeave}
                >
                  {t('dir.reg.call')} {place.contactPhone}
                </a>
              )}
              {place.requalifyBy && <span>{t('dir.reg.checked')} {place.requalifyBy}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

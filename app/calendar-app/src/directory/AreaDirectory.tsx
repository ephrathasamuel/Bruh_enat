import { useState } from 'react';
import { t } from '../i18n/t';
import { askPosition, nearestTown } from './nearest';
import { RegisteredPlaces } from './RegisteredPlaces';
import places from '../../../content/places.json';

interface RegionPack {
  region: string;
  packVersion: number;
  note: string;
  entries: Array<{
    id: string;
    name: string;
    type: string;
    cityOrZone: string;
    woreda: string;
    phonePublished?: string;
    phoneVerified?: boolean;
    checkedOn?: string;
    costOrHours?: string;
    sourceNamed: string;
    sources: string[];
    foundBy: string[];
    level2: string;
  }>;
}

const HIDDEN_NAMES = /gbv|gender|traffick|assault|harass|survivor|danger/i;

export function AreaDirectory() {
  const [region, setRegion] = useState('');
  const [zone, setZone] = useState('');
  const [need, setNeed] = useState('');
  const [pack, setPack] = useState<RegionPack | null>(null);
  const [located, setLocated] = useState(false);

  async function chooseRegion(value: string) {
    setRegion(value);
    setZone('');
    setPack(null);
    if (!value) return;
    const packs = import.meta.glob('../../../content/areas/*.json', { eager: false });
    const loader = packs[`../../../content/areas/${value}.json`];
    if (loader) setPack(await loader() as RegionPack);
  }

  async function useLocation() {
    const position = await askPosition();
    if (!position) return;
    const town = nearestTown(position.lat, position.lon);
    setLocated(true);
    await chooseRegion(town.region);
    setZone(town.level2);
  }

  const regionData = (places as { regions: Array<{ slug: string; en: string; am: string; kind: string; level2: Array<{ en: string }> }> }).regions;
  const selected = regionData.find((item) => item.slug === region);

  return (
    <main>
      <h1>{t('dir.title')}</h1>
      <p>{t('dir.pickRegion')}</p>
      <p>{t('dir.private')}</p>

      <button type="button" onClick={() => void useLocation()}>{t('dir.useLocation')}</button>
      {located && <p role="status">{t('dir.locationUsed')}</p>}

      <label htmlFor="area-region">{t('dir.q.region')}</label>
      <select id="area-region" value={region} onChange={(event) => void chooseRegion(event.target.value)}>
        <option value="">{t('dir.pickRegion')}</option>
        {regionData.map((item) => <option key={item.slug} value={item.slug}>{t('area.region.' + item.slug)}</option>)}
      </select>

      {selected && <>
        <label htmlFor="area-zone">{t('dir.pickZone')}</label>
        <input id="area-zone" autoComplete="off" autoCorrect="off" spellCheck={false} value={zone} onChange={(event) => setZone(event.target.value)} placeholder={t('dir.pickZone')} />
      </>}

      <label htmlFor="area-need">{t('dir.pickNeed')}</label>
      <select id="area-need" value={need} onChange={(event) => setNeed(event.target.value)}>
        <option value="">{t('dir.need.any')}</option>
        <option value="health">{t('dir.need.health')}</option>
        <option value="psychosocial">{t('dir.need.psychosocial')}</option>
        <option value="legal">{t('dir.need.legal')}</option>
        <option value="safety">{t('dir.need.safety')}</option>
      </select>

      <section aria-label={t('dir.inArea')}>
        <h2>{t('dir.inArea')}</h2>
        {!pack && region && <p>{t('dir.loading')}</p>}
        {pack?.entries
          .filter((entry) => !HIDDEN_NAMES.test(entry.name))
          .filter((entry) => !zone || entry.cityOrZone === zone || entry.level2 === zone)
          .filter((entry) => !need || entry.sourceNamed.toLowerCase().includes(need))
          .map((entry) => (
            <article key={entry.id}>
              <h3>{HIDDEN_NAMES.test(entry.name) ? t('dir.officialNameHidden') : entry.name}</h3>
              <p>{entry.cityOrZone}{entry.woreda ? `, ${entry.woreda}` : ''}</p>
              {entry.phonePublished && entry.phoneVerified && entry.checkedOn
                ? <a href={`tel:${entry.phonePublished}`}>{entry.phonePublished}</a>
                : <p>{t('dir.notChecked')}</p>}
              {entry.checkedOn && <p>{t('dir.checkedOn')}: {entry.checkedOn}</p>}
            </article>
          ))}
        {region && pack && pack.entries.length === 0 && <p>{t('dir.none')}</p>}
      </section>

      <aside>
        <strong>{t('safety.call')} 991</strong>
        <strong>{t('safety.call')} 7711</strong>
      </aside>
      {region && <RegisteredPlaces region={region} zone={zone || null} />}
    </main>
  );
}

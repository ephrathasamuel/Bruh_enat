// Places near her (owner 6 Dec): region, then its own sub city / zone box, then the kind of help.
// Data: researched public listings in content/areas (Dec 2026). Numbers are shown only when checked by phone
// (rule 5); until then the card says to go in person or call 7711 first. Nothing is saved or sent.
import { useState } from 'react';
import { t } from '../i18n/t';
import { askPosition, nearestTown } from './nearest';
import { RegisteredPlaces } from './RegisteredPlaces';
import { Icon } from '../ui/Icon';
import places from '../../../content/places.json';
import nationalJson from '../../../content/areas/national.json';

interface Entry {
  id: string; name: string; type: string; cityOrZone: string; woreda: string;
  phonePublished?: string; phoneVerified?: boolean; checkedOn?: string | null; costOrHours?: string; level2?: string;
}
interface RegionPack { region: string; entries: Entry[] }

// Names and notes with hard words are not shown on her screen (rule 8); the kind of help is shown instead.
const HARD_WORDS = /gbv|gender|traffick|assault|harass|survivor|danger|violence|abuse|rape|victim|sexual/i;
const ADDIS_SUBCITIES = ['Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk Lafto', 'Yeka'];
const NEED_TYPES: Record<string, string[]> = {
  health: ['medical'], psychosocial: ['counselling'], legal: ['legal', 'legal / hotline'], safety: ['shelter', 'safety', 'hotline', 'government office'],
};
const TYPE_ICON: Record<string, string> = { medical: 'medical', counselling: 'counselling', legal: 'legal', 'legal / hotline': 'legal', shelter: 'shelter', safety: 'safety', hotline: 'hotline', 'government office': 'building' };
const typeKey = (type: string) => 'dir.type.' + type.replace(/\s*\/\s*/g, '-').replace(/\s+/g, '-');
const NATIONAL = (nationalJson as RegionPack).entries;
const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function inSub(e: Entry, sub: string): boolean {
  const k = norm(sub);
  return [e.level2, e.woreda, e.cityOrZone, e.name].some((x) => x && norm(x).includes(k));
}
const isWide = (e: Entry) => !e.level2 && !e.woreda;

function Place({ e }: { e: Entry }) {
  const hidden = HARD_WORDS.test(e.name);
  const where = [e.level2, e.woreda, e.cityOrZone].filter((x, i, xs) => x && xs.indexOf(x) === i).join(', ');
  return (
    <li className="place card">
      <span className="tile-ic"><Icon name={TYPE_ICON[e.type] ?? 'pin'} /></span>
      <div>
        <strong>{hidden ? t(typeKey(e.type)) : e.name}</strong>
        <span className="place-kind">{t(typeKey(e.type))}</span>
        {where && !HARD_WORDS.test(where) && <span>{where}</span>}
        {e.costOrHours && !HARD_WORDS.test(e.costOrHours) && e.costOrHours !== 'same' && <span className="place-note">{e.costOrHours}</span>}
        {e.phonePublished && e.phoneVerified && e.checkedOn
          ? <a className="call" href={`tel:${e.phonePublished}`}>{t('safety.call')} {e.phonePublished}</a>
          : <em className="place-note">{t('dir.goInPerson')}</em>}
      </div>
    </li>
  );
}

export function AreaDirectory() {
  const [region, setRegion] = useState('');
  const [sub, setSub] = useState('');
  const [need, setNeed] = useState('');
  const [pack, setPack] = useState<RegionPack | null>(null);
  const [located, setLocated] = useState(false);

  async function chooseRegion(value: string) {
    setRegion(value); setSub(''); setPack(null);
    if (!value) return;
    const packs = import.meta.glob('../../../content/areas/*.json', { eager: false });
    const loader = packs[`../../../content/areas/${value}.json`];
    if (!loader) return;
    const mod = (await loader()) as { default?: RegionPack } & Partial<RegionPack>;
    setPack(mod.default ?? (mod as RegionPack));
  }
  async function useLocation() {
    const position = await askPosition();
    if (!position) return;
    const town = nearestTown(position.lat, position.lon);
    setLocated(true);
    await chooseRegion(town.region);
    setSub(town.level2);
  }

  const regionData = (places as { regions: Array<{ slug: string }> }).regions;
  const entries = pack?.entries ?? [];
  const subs = region === 'addis-ababa'
    ? ADDIS_SUBCITIES
    : [...new Set(entries.map((e) => e.level2).filter((x): x is string => Boolean(x)))].sort();
  const byNeed = (e: Entry) => !need || (NEED_TYPES[need] ?? []).includes(e.type);
  const local = entries.filter(byNeed).filter((e) => !isWide(e) && (!sub || inSub(e, sub)));
  const wide = entries.filter(byNeed).filter(isWide);
  const country = NATIONAL.filter(byNeed);
  const subLabel = region === 'addis-ababa' ? t('dir.q.subcity') : t('dir.q.zone');

  return (
    <div className="area-dir">
      <p>{t('dir.private')}</p>
      <button type="button" onClick={() => void useLocation()}><Icon name="pin" size={20} /> {t('dir.useLocation')}</button>
      {located && <p role="status">{t('dir.locationUsed')}</p>}

      <div className="dir-pickers">
        <div className="field">
          <label htmlFor="area-region">{t('dir.q.region')}</label>
          <select id="area-region" value={region} onChange={(e) => void chooseRegion(e.target.value)}>
            <option value="">{t('dir.pickRegion')}</option>
            {regionData.filter((r) => r.slug !== 'national').map((r) => <option key={r.slug} value={r.slug}>{t('area.region.' + r.slug)}</option>)}
          </select>
        </div>
        {region && (
          <div className="field">
            <label htmlFor="area-sub">{subLabel}</label>
            {subs.length > 0 ? (
              <select id="area-sub" value={sub} onChange={(e) => setSub(e.target.value)}>
                <option value="">{t('dir.allSub')}</option>
                {subs.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            ) : <input id="area-sub" {...FIELD} value={sub} onChange={(e) => setSub(e.target.value)} />}
          </div>
        )}
        <div className="field">
          <label htmlFor="area-need">{t('dir.pickNeed')}</label>
          <select id="area-need" value={need} onChange={(e) => setNeed(e.target.value)}>
            <option value="">{t('dir.need.any')}</option>
            <option value="health">{t('dir.need.health')}</option>
            <option value="psychosocial">{t('dir.need.psychosocial')}</option>
            <option value="legal">{t('dir.need.legal')}</option>
            <option value="safety">{t('dir.need.safety')}</option>
          </select>
        </div>
      </div>

      {region && !pack && <p role="status">{t('dir.loading')}</p>}
      {pack && (
        <>
          <h2 className="section-title">{sub || t('dir.inArea')}</h2>
          {local.length ? <ul className="places">{local.map((e) => <Place key={e.id} e={e} />)}</ul>
            : <p>{sub ? t('dir.noneSub') : t('dir.none')}</p>}
          {wide.length > 0 && <><h2 className="section-title">{t('dir.cityWide')}</h2><ul className="places">{wide.map((e) => <Place key={e.id} e={e} />)}</ul></>}
        </>
      )}
      {country.length > 0 && (
        <details className="dir-more">
          <summary>{t('dir.countryWide')} ({country.length})</summary>
          <ul className="places">{country.map((e) => <Place key={e.id} e={e} />)}</ul>
        </details>
      )}
      <p className="what">{t('dir.draftNote')}</p>
      {region && <RegisteredPlaces region={region} zone={sub || null} />}
    </div>
  );
}

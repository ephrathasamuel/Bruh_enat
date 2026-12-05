import { setAboutLang } from '../ui/about';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CreatorTab } from './CreatorTab';
import { onAssistLang, savedAssistLang } from '../shell/assist';
import { REGISTER_WORDS } from './text-i18n';
import { REGISTER_EXTRA } from './extra-i18n';
import placesData from '../../../content/places.json';
import { PageTools } from '../ui/PageTools';
import { STAFF_TOOL_WORDS } from '../ui/staff-tool-words';
import {
  PLACE_TYPES,
  REG_LANGS,
  SERVICES_OFFERED,
  VOLUNTEER_ROLES,
  oneYearLater,
  type PlaceRecord,
  type PlaceType,
  type RegLang,
  type RegStatus,
  type ServiceOffered,
  type VolunteerRecord,
  type VolunteerRole,
} from '../../../shared/registry-store';

/** All UI text in one object for later translation (TASK-005). */
const TEXT_EN = {
  banner: 'SYNTHETIC DEMO: Organisational registration only. No real personal or case data.',
  title: 'Partner registration',
  honestRule: 'Places appear to women only after approval and a phone check.',
  orgRule: 'Organisations register, never individuals. Volunteers are vetted and reached only through an approved organisation.',
  tabs: {
    apply: 'Apply as a place',
    admin: 'Admin',
    volunteers: 'Our volunteers',
    courses: 'Teach a course',
  },
  apply: {
    heading: 'Register an organisation or safe place',
    type: 'Place type',
    name: 'Organisation or place name',
    region: 'Region',
    zone: 'Zone or sub-city',
    addressNote: 'Address or landmark note',
    hours: 'Opening hours',
    languages: 'Languages spoken',
    services: 'Services offered',
    contactPhone: 'Organisation contact phone (synthetic)',
    hoursHint: 'Mon to Fri, 08:30 to 17:00',
    roleHint: 'e.g. Case coordinator or clinic nurse',
    focalRole: 'Focal person role (no personal names)',
    agreements: 'Safety agreements (all required)',
    agConfidentiality: 'Confidentiality: we keep every woman’s visit and details private.',
    agConsent: 'Consent: we never contact her without her clear consent.',
    agTraining: 'Training: staff and any volunteers have completed or scheduled safety training.',
    submit: 'Submit application',
    submittedTitle: 'Application submitted',
    submittedNote: 'Status: submitted. Our team will complete a phone check before approval.',
    another: 'Submit another application',
  },
  admin: {
    heading: 'Admin review (demo)',
    hint: 'Demo login: admin / admin-demo',
    user: 'Username',
    pass: 'Password',
    login: 'Sign in',
    logout: 'Sign out',
    refresh: 'Refresh list',
    phoneCheck: 'Mark phone checked',
    approve: 'Approve',
    decline: 'Decline',
    requalifyBy: 'Requalify by (YYYY-MM-DD)',
    declineReason: 'Decline reason',
    orgCodeLabel: 'Approved org code (share with the organisation):',
    empty: 'No applications yet.',
  },
  volunteers: {
    heading: 'Our volunteers (approved organisations only)',
    hint: 'Demo approved codes: LEGAL-DEMO-01 or HEALTH-DEMO-02 (or an org code from Admin approval).',
    orgCode: 'Organisation code',
    login: 'Open roster',
    logout: 'Sign out',
    neverPhone: 'Volunteers are reached only through the organisation. Never phone numbers shown to women.',
    addHeading: 'Add a vetted volunteer by role',
    role: 'Role',
    trainingDate: 'Training date',
    areaHint: 'e.g. Kirkos, Woreda 2',
    daysHint: 'e.g. Mon, Wed, Fri',
    area: 'Area (woreda or zone)',
    dutyDays: 'Duty days',
    addBtn: 'Add volunteer',
    listHeading: 'Active vetted volunteers',
    empty: 'No volunteers added yet.',
  },
  types: {
    one_stop_centre: 'One Stop Centre',
    health_post: 'Health post or health centre',
    clinic: 'Clinic',
    pharmacy: 'Pharmacy',
    safe_point: 'Shop or market safe point',
    safe_rest: 'Safe place to rest or shelter',
    legal_aid: 'Legal aid office',
    school_office: 'School or university office',
    womens_association: "Women's association",
  } as Record<PlaceType, string>,
  services: {
    health: 'Health',
    talk: 'Someone to talk to',
    legal: 'Legal help',
    safe_place: 'A safe place',
    safe_rest: 'A safe place to rest',
  } as Record<ServiceOffered, string>,
  langs: {
    am: 'Amharic (am)',
    om: 'Afaan Oromoo (om)',
    ti: 'Tigrinya (ti)',
    so: 'Af Soomaali (so)',
    en: 'English (en)',
  } as Record<RegLang, string>,
  roles: {
    walk_with_her: 'Walk with her to a service',
    safe_rest: 'A safe place to rest for a few hours',
    language_helper: 'Language helper',
  } as Record<VolunteerRole, string>,
  status: {
    submitted: 'Submitted (waiting for phone check)',
    phone_check: 'Phone checked (ready for review)',
    approved: 'Approved (live)',
    declined: 'Declined',
  } as Record<RegStatus, string>,
};
// Page words in 5 languages (owner 6 Dec). RegisterApp sets TEXT before it draws; English fills any gap.
type Deep<T> = { [K in keyof T]?: T[K] extends string ? string : Deep<T[K]> };
function merge<T>(base: T, over: Deep<T> | undefined): T {
  if (!over) return base;
  const out = { ...base } as Record<string, unknown>;
  for (const [k, v] of Object.entries(over)) {
    const b = (base as Record<string, unknown>)[k];
    out[k] = v && typeof v === 'object' && b && typeof b === 'object' ? merge(b, v as Deep<typeof b>) : (typeof v === 'string' && v ? v : b);
  }
  return out as T;
}
export type RegisterWords = Deep<typeof TEXT_EN>;
let TEXT: typeof TEXT_EN = TEXT_EN;
type PageLang = 'en' | 'am' | 'om' | 'ti' | 'so';
const PAGE_LANGS: ReadonlyArray<readonly [PageLang, string]> = [['am', 'አማርኛ'], ['om', 'Afaan Oromoo'], ['ti', 'ትግርኛ'], ['so', 'Af Soomaali'], ['en', 'English']];


interface RegionEntry {
  slug: string;
  en: string;
  am?: string;
  level2: { en: string }[];
}

const REGIONS = (placesData as { regions: RegionEntry[] }).regions;
// Addis Ababa has no level 2 list in the places data: use its 11 sub cities (same list as the directory, 6 Dec).
// Any other region without a list shows its own name, not its slug.
const ADDIS_SUBCITIES = ['Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk Lafto', 'Yeka'];
function zonesOf(slug: string): { en: string }[] {
  const r = REGIONS.find((x) => x.slug === slug);
  if (r?.level2?.length) return r.level2;
  if (slug === 'addis-ababa') return ADDIS_SUBCITIES.map((en) => ({ en }));
  return [{ en: r?.en ?? slug }];
}

async function api<T>(url: string, opts?: RequestInit): Promise<{ ok: boolean; status: number; body: T & { error?: string } }> {
  const deep = /^\/api\/registry\/([a-z]+\/[a-z/]+)$/.exec(url); // Vercel 404s two level paths: use ?p= (6 Dec)
  const res = await fetch(deep ? `/api/registry/go?p=${deep[1]}` : url, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts?.headers ?? {}) },
  });
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  return { ok: res.ok, status: res.status, body };
}

function toggleIn<T extends string>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export function RegisterApp() {
  const [lang, setLang] = useState<PageLang>(() => savedAssistLang() ?? 'en');
  useEffect(() => onAssistLang((l) => setLang(l)), []); // follow the accessibility bar's language setting
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => setAboutLang(lang), [lang]);
  TEXT = lang === 'en' ? TEXT_EN : merge(merge(TEXT_EN, REGISTER_WORDS[lang]), REGISTER_EXTRA[lang] as RegisterWords);
  const [tab, setTab] = useState<'apply' | 'admin' | 'volunteers' | 'courses'>('apply');

  return (
    <div className="screen" style={{ maxWidth: 920, margin: '0 auto', padding: '16px', boxSizing: 'border-box' }}>
      <div className="card" role="note" style={{ marginBottom: 12, borderLeft: '4px solid var(--accent, #0f766e)' }}>
        <strong>{TEXT.banner}</strong>
        <p className="muted-text" style={{ margin: '6px 0 0' }}>{TEXT.honestRule}</p>
        <p className="muted-text" style={{ margin: '4px 0 0' }}>{TEXT.orgRule}</p>
      </div>

      <header className="top-bar" style={{ flexWrap: 'wrap', gap: 8 }}>
        <h1 className="app-title" style={{ margin: 0 }}>{TEXT.title}</h1>
        <PageTools words={STAFF_TOOL_WORDS[lang]} lang={lang} langs={PAGE_LANGS} onLang={(l: PageLang) => setLang(l)} />
        <nav aria-label="Registration sections" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(['apply', 'admin', 'volunteers', 'courses'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={`btn ${tab === k ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minHeight: 44 }}
              onClick={() => setTab(k)}
            >
              {TEXT.tabs[k]}
            </button>
          ))}
        </nav>
      </header>

      {tab === 'apply' && <ApplyTab />}
      {tab === 'admin' && <AdminTab />}
      {tab === 'volunteers' && <VolunteersTab />}
      {tab === 'courses' && <CreatorTab lang={lang} />}
    </div>
  );
}

function ApplyTab() {
  const defaultRegion = REGIONS[0]?.slug ?? 'addis-ababa';
  const [type, setType] = useState<PlaceType>('one_stop_centre');
  const [name, setName] = useState('');
  const [region, setRegion] = useState(defaultRegion);
  const zones = useMemo(() => zonesOf(region), [region]);
  const [zone, setZone] = useState(zones[0]?.en ?? '');
  const [addressNote, setAddressNote] = useState('');
  const [hours, setHours] = useState('');
  const [languages, setLanguages] = useState<RegLang[]>(['am']);
  const [services, setServices] = useState<ServiceOffered[]>(['talk']);
  const [contactPhone, setContactPhone] = useState('');
  const [focalRole, setFocalRole] = useState('');
  const [agConf, setAgConf] = useState(false);
  const [agConsent, setAgConsent] = useState(false);
  const [agTrain, setAgTrain] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<PlaceRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const onRegionChange = (next: string) => {
    setRegion(next);
    const nextZones = zonesOf(next);
    setZone(nextZones[0]?.en ?? '');
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await api<{ place: PlaceRecord }>('/api/registry/apply', {
      method: 'POST',
      body: JSON.stringify({
        type,
        name,
        region,
        zone: zone || region,
        addressNote,
        hours,
        languages,
        services,
        contactPhone,
        focalRole,
        agreements: {
          confidentiality: agConf,
          consentBeforeContact: agConsent,
          trainingDoneOrPlanned: agTrain,
        },
      }),
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.body.error ?? 'Could not submit application.');
      return;
    }
    setDone(res.body.place);
  };

  if (done) {
    return (
      <section className="card">
        <h2>{TEXT.apply.submittedTitle}</h2>
        <p>{done.name} ({TEXT.types[done.type]})</p>
        <p className="muted-text">{TEXT.apply.submittedNote}</p>
        <p className="muted-text">Reference ID: {done.id}</p>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ minHeight: 44 }}
          onClick={() => {
            setDone(null);
            setName('');
            setAddressNote('');
            setHours('');
            setContactPhone('');
            setFocalRole('');
            setAgConf(false);
            setAgConsent(false);
            setAgTrain(false);
          }}
        >
          {TEXT.apply.another}
        </button>
      </section>
    );
  }

  return (
    <form className="card" onSubmit={(e) => void onSubmit(e)} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: 0 }}>{TEXT.apply.heading}</h2>

      <div>
        <label className="field-label" htmlFor="reg-type">{TEXT.apply.type}</label>
        <select id="reg-type" className="text-input wide" value={type} onChange={(e) => setType(e.target.value as PlaceType)}>
          {PLACE_TYPES.map((pt) => <option key={pt} value={pt}>{TEXT.types[pt]}</option>)}
        </select>
      </div>

      <div>
        <label className="field-label" htmlFor="reg-name">{TEXT.apply.name}</label>
        <input id="reg-name" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
          value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <div>
          <label className="field-label" htmlFor="reg-region">{TEXT.apply.region}</label>
          <select id="reg-region" className="text-input wide" value={region} onChange={(e) => onRegionChange(e.target.value)}>
            {REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.en} ({r.am ?? ''})</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="reg-zone">{TEXT.apply.zone}</label>
          <select id="reg-zone" className="text-input wide" value={zone} onChange={(e) => setZone(e.target.value)}>
            {zones.length === 0 ? <option value={region}>{region}</option> : zones.map((z) => <option key={z.en} value={z.en}>{z.en}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="reg-addr">{TEXT.apply.addressNote}</label>
        <input id="reg-addr" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
          value={addressNote} onChange={(e) => setAddressNote(e.target.value)} maxLength={160} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <div>
          <label className="field-label" htmlFor="reg-hours">{TEXT.apply.hours}</label>
          <input id="reg-hours" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
            placeholder={TEXT.apply.hoursHint} value={hours} onChange={(e) => setHours(e.target.value)} maxLength={80} />
        </div>
        <div>
          <label className="field-label" htmlFor="reg-phone">{TEXT.apply.contactPhone}</label>
          <input id="reg-phone" className="text-input wide" type="tel" autoComplete="off" autoCorrect="off" spellCheck={false}
            placeholder="+251-11-000-0000" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} maxLength={30} required />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="reg-focal">{TEXT.apply.focalRole}</label>
        <input id="reg-focal" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
          placeholder={TEXT.apply.roleHint} value={focalRole} onChange={(e) => setFocalRole(e.target.value)} maxLength={80} required />
      </div>

      <div>
        <span className="field-label">{TEXT.apply.languages}</span>
        <div className="chip-row">
          {REG_LANGS.map((l) => (
            <button key={l} type="button" className="chip" aria-pressed={languages.includes(l)}
              onClick={() => setLanguages(toggleIn(languages, l))}>
              {TEXT.langs[l]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="field-label">{TEXT.apply.services}</span>
        <div className="chip-row">
          {SERVICES_OFFERED.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={services.includes(s)}
              onClick={() => setServices(toggleIn(services, s))}>
              {TEXT.services[s]}
            </button>
          ))}
        </div>
      </div>

      <fieldset style={{ border: '1px solid var(--border, #cbd5e1)', borderRadius: 8, padding: 12, margin: 0 }}>
        <legend>{TEXT.apply.agreements}</legend>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
          <input type="checkbox" checked={agConf} onChange={(e) => setAgConf(e.target.checked)} />
          <span>{TEXT.apply.agConfidentiality}</span>
        </label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
          <input type="checkbox" checked={agConsent} onChange={(e) => setAgConsent(e.target.checked)} />
          <span>{TEXT.apply.agConsent}</span>
        </label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <input type="checkbox" checked={agTrain} onChange={(e) => setAgTrain(e.target.checked)} />
          <span>{TEXT.apply.agTraining}</span>
        </label>
      </fieldset>

      {error && <p className="status-msg" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary" style={{ minHeight: 48 }} disabled={busy}>
        {TEXT.apply.submit}
      </button>
    </form>
  );
}

function AdminTab() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState('admin');
  const [pass, setPass] = useState('admin-demo');
  const [places, setPlaces] = useState<PlaceRecord[]>([]);
  const [err, setErr] = useState('');
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [dates, setDates] = useState<Record<string, string>>({});

  const loadList = async (tok: string) => {
    const res = await api<{ places: PlaceRecord[] }>('/api/registry/admin/list', {
      method: 'POST',
      body: JSON.stringify({ token: tok }),
    });
    if (res.ok) setPlaces(res.body.places);
    else setErr(res.body.error ?? 'Could not load list.');
  };

  const login = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await api<{ token: string }>('/api/registry/admin/login', {
      method: 'POST',
      body: JSON.stringify({ user, pass }),
    });
    if (!res.ok) {
      setErr(res.body.error ?? 'Login failed.');
      return;
    }
    setToken(res.body.token);
    await loadList(res.body.token);
  };

  const review = async (id: string, status: RegStatus) => {
    if (!token) return;
    setErr('');
    const res = await api<{ place: PlaceRecord }>('/api/registry/admin/review', {
      method: 'POST',
      body: JSON.stringify({
        token,
        id,
        status,
        reason: reasons[id],
        requalifyBy: dates[id] || oneYearLater(Date.now()),
      }),
    });
    if (!res.ok) {
      setErr(res.body.error ?? 'Update failed.');
      return;
    }
    await loadList(token);
  };

  if (!token) {
    return (
      <form className="card" onSubmit={(e) => void login(e)} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ margin: 0 }}>{TEXT.admin.heading}</h2>
        <p className="muted-text" style={{ margin: 0 }}>{TEXT.admin.hint}</p>
        <label className="field-label" htmlFor="adm-u">{TEXT.admin.user}</label>
        <input id="adm-u" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
          value={user} onChange={(e) => setUser(e.target.value)} />
        <label className="field-label" htmlFor="adm-p">{TEXT.admin.pass}</label>
        <input id="adm-p" className="text-input wide" type="password" autoComplete="off" autoCorrect="off" spellCheck={false}
          value={pass} onChange={(e) => setPass(e.target.value)} />
        {err && <p className="status-msg" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ minHeight: 44 }}>{TEXT.admin.login}</button>
      </form>
    );
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <strong>{TEXT.admin.heading}</strong>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={() => void loadList(token)}>{TEXT.admin.refresh}</button>
          <button type="button" className="btn btn-secondary" onClick={() => setToken(null)}>{TEXT.admin.logout}</button>
        </div>
      </div>
      {err && <p className="status-msg" role="alert">{err}</p>}
      {places.length === 0 ? <p className="muted-text">{TEXT.admin.empty}</p> : places.map((p) => (
        <article key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
            <strong>{p.name}</strong>
            <span className="chip">{TEXT.status[p.status]}</span>
          </div>
          <div className="muted-text">
            {TEXT.types[p.type]} · {p.region} / {p.zone} · {p.contactPhone} · {p.focalRole}
          </div>
          {p.orgCode && (
            <div style={{ padding: 8, borderRadius: 6, background: 'var(--surface-2, rgba(15,118,110,0.08))' }}>
              {TEXT.admin.orgCodeLabel} <code>{p.orgCode}</code> · Requalify by: {p.requalifyBy}
            </div>
          )}
          {p.declineReason && <p className="muted-text">Declined: {p.declineReason}</p>}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {p.status === 'submitted' && (
              <button type="button" className="btn btn-secondary" style={{ minHeight: 44 }}
                onClick={() => void review(p.id, 'phone_check')}>
                {TEXT.admin.phoneCheck}
              </button>
            )}
            {(p.status === 'phone_check' || p.status === 'approved') && (
              <>
                <input
                  className="text-input"
                  aria-label={TEXT.admin.requalifyBy}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={oneYearLater(Date.now())}
                  value={dates[p.id] ?? p.requalifyBy ?? oneYearLater(Date.now())}
                  onChange={(e) => setDates({ ...dates, [p.id]: e.target.value })}
                  style={{ maxWidth: 150 }}
                />
                <button type="button" className="btn btn-primary" style={{ minHeight: 44 }}
                  onClick={() => void review(p.id, 'approved')}>
                  {TEXT.admin.approve}
                </button>
              </>
            )}
            <input
              className="text-input"
              aria-label={TEXT.admin.declineReason}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={TEXT.admin.declineReason}
              value={reasons[p.id] ?? ''}
              onChange={(e) => setReasons({ ...reasons, [p.id]: e.target.value })}
              style={{ flex: '1 1 180px' }}
            />
            <button type="button" className="btn btn-secondary" style={{ minHeight: 44 }}
              onClick={() => void review(p.id, 'declined')}>
              {TEXT.admin.decline}
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}

function VolunteersTab() {
  const [orgCode, setOrgCode] = useState('LEGAL-DEMO-01');
  const [session, setSession] = useState<{ token: string; place: PlaceRecord } | null>(null);
  const [vols, setVols] = useState<VolunteerRecord[]>([]);
  const [role, setRole] = useState<VolunteerRole>('walk_with_her');
  const [trainingDate, setTrainingDate] = useState('2026-11-20');
  const [area, setArea] = useState('');
  const [dutyDays, setDutyDays] = useState('');
  const [err, setErr] = useState('');

  const loadVols = async (tok: string) => {
    const res = await api<{ volunteers: VolunteerRecord[] }>('/api/registry/org/volunteers', {
      method: 'POST',
      body: JSON.stringify({ token: tok }),
    });
    if (res.ok) setVols(res.body.volunteers);
  };

  const login = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await api<{ token: string; place: PlaceRecord }>('/api/registry/org/login', {
      method: 'POST',
      body: JSON.stringify({ orgCode }),
    });
    if (!res.ok) {
      setErr(res.body.error ?? 'Could not open roster.');
      return;
    }
    setSession(res.body);
    await loadVols(res.body.token);
  };

  const addVol = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setErr('');
    const res = await api<{ volunteer: VolunteerRecord }>('/api/registry/org/volunteers/add', {
      method: 'POST',
      body: JSON.stringify({ token: session.token, role, trainingDate, area, dutyDays }),
    });
    if (!res.ok) {
      setErr(res.body.error ?? 'Could not add volunteer.');
      return;
    }
    setArea('');
    setDutyDays('');
    await loadVols(session.token);
  };

  if (!session) {
    return (
      <form className="card" onSubmit={(e) => void login(e)} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ margin: 0 }}>{TEXT.volunteers.heading}</h2>
        <p className="muted-text" style={{ margin: 0 }}>{TEXT.volunteers.hint}</p>
        <label className="field-label" htmlFor="vol-code">{TEXT.volunteers.orgCode}</label>
        <input id="vol-code" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
          value={orgCode} onChange={(e) => setOrgCode(e.target.value)} required />
        {err && <p className="status-msg" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ minHeight: 44 }}>{TEXT.volunteers.login}</button>
      </form>
    );
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <strong>{session.place.name}</strong>
          <div className="muted-text">{TEXT.volunteers.neverPhone}</div>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => setSession(null)}>{TEXT.volunteers.logout}</button>
      </div>

      <form className="card" onSubmit={(e) => void addVol(e)} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ margin: 0 }}>{TEXT.volunteers.addHeading}</h3>
        <label className="field-label" htmlFor="vol-role">{TEXT.volunteers.role}</label>
        <select id="vol-role" className="text-input wide" value={role} onChange={(e) => setRole(e.target.value as VolunteerRole)}>
          {VOLUNTEER_ROLES.map((r) => <option key={r} value={r}>{TEXT.roles[r]}</option>)}
        </select>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <div>
            <label className="field-label" htmlFor="vol-date">{TEXT.volunteers.trainingDate}</label>
            <input id="vol-date" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
              placeholder="YYYY-MM-DD" value={trainingDate} onChange={(e) => setTrainingDate(e.target.value)} required />
          </div>
          <div>
            <label className="field-label" htmlFor="vol-area">{TEXT.volunteers.area}</label>
            <input id="vol-area" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
              placeholder={TEXT.volunteers.areaHint} value={area} onChange={(e) => setArea(e.target.value)} required />
          </div>
          <div>
            <label className="field-label" htmlFor="vol-days">{TEXT.volunteers.dutyDays}</label>
            <input id="vol-days" className="text-input wide" autoComplete="off" autoCorrect="off" spellCheck={false}
              placeholder={TEXT.volunteers.daysHint} value={dutyDays} onChange={(e) => setDutyDays(e.target.value)} required />
          </div>
        </div>
        {err && <p className="status-msg" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ minHeight: 44 }}>{TEXT.volunteers.addBtn}</button>
      </form>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>{TEXT.volunteers.listHeading}</h3>
        {vols.length === 0 ? <p className="muted-text">{TEXT.volunteers.empty}</p> : (
          <ul className="item-list">
            {vols.map((v) => (
              <li key={v.id} className="item-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                <strong>{TEXT.roles[v.role]}</strong>
                <span className="muted-text">Area: {v.area} · Duty: {v.dutyDays} · Trained: {v.trainingDate}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

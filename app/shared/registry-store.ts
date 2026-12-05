// Partner organisation & place registration store (TASK-005).
// In memory, pure functions, synthetic demo only.
// Rule: organisations register, never individuals; volunteers exist only under an approved organisation.

export const PLACE_TYPES = [
  'one_stop_centre',
  'health_post',
  'clinic',
  'pharmacy',
  'safe_point',
  'safe_rest',
  'legal_aid',
  'school_office',
  'womens_association',
] as const;
export type PlaceType = (typeof PLACE_TYPES)[number];

export const SERVICES_OFFERED = ['health', 'talk', 'legal', 'safe_place', 'safe_rest'] as const;
export type ServiceOffered = (typeof SERVICES_OFFERED)[number];

export const REG_LANGS = ['am', 'om', 'ti', 'so', 'en'] as const;
export type RegLang = (typeof REG_LANGS)[number];

export const VOLUNTEER_ROLES = ['walk_with_her', 'safe_rest', 'language_helper'] as const;
export type VolunteerRole = (typeof VOLUNTEER_ROLES)[number];

export type RegStatus = 'submitted' | 'phone_check' | 'approved' | 'declined';

export interface AgreementTicks {
  confidentiality: boolean;
  consentBeforeContact: boolean;
  trainingDoneOrPlanned: boolean;
}

export interface PlaceApplicationInput {
  type: PlaceType;
  name: string;
  region: string;
  zone: string;
  addressNote: string;
  hours: string;
  languages: RegLang[];
  services: ServiceOffered[];
  contactPhone: string;
  focalRole: string;
  agreements: AgreementTicks;
}

export interface PlaceRecord extends PlaceApplicationInput {
  id: string;
  status: RegStatus;
  orgCode?: string;
  declineReason?: string;
  requalifyBy?: string; // YYYY-MM-DD
  submittedAt: number;
  updatedAt: number;
}

export interface PublicPlace {
  id: string;
  type: PlaceType;
  name: string;
  region: string;
  zone: string;
  addressNote: string;
  hours: string;
  languages: RegLang[];
  services: ServiceOffered[];
  contactPhone: string;
  focalRole: string;
  requalifyBy: string;
}

export interface VolunteerInput {
  role: VolunteerRole;
  trainingDate: string;
  area: string;
  dutyDays: string;
}

export interface VolunteerRecord extends VolunteerInput {
  id: string;
  orgId: string;
  addedAt: number;
}

export type Res = { status: number; body: unknown };

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin-demo';
const SESSION_TTL_MS = 8 * 3600_000;
const CODE_ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function randHex(bytes = 8): string {
  const u = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(u);
  return Array.from(u, (b) => b.toString(16).padStart(2, '0')).join('');
}

function makeOrgCode(): string {
  const u = new Uint8Array(6);
  globalThis.crypto.getRandomValues(u);
  const s = Array.from(u, (b) => CODE_ALPHA[b % CODE_ALPHA.length]).join('');
  return `ORG-${s.slice(0, 3)}-${s.slice(3)}`;
}

export function isoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function oneYearLater(ms: number): string {
  const d = new Date(ms);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

export function isRequalifyExpired(requalifyBy: string | undefined, nowMs: number): boolean {
  if (!requalifyBy || !/^\d{4}-\d{2}-\d{2}$/.test(requalifyBy)) return true;
  return requalifyBy < isoDate(nowMs);
}

export function toPublicPlace(p: PlaceRecord): PublicPlace {
  return {
    id: p.id,
    type: p.type,
    name: p.name,
    region: p.region,
    zone: p.zone,
    addressNote: p.addressNote,
    hours: p.hours,
    languages: [...p.languages],
    services: [...p.services],
    contactPhone: p.contactPhone,
    focalRole: p.focalRole,
    requalifyBy: p.requalifyBy ?? '',
  };
}

export interface SeedData {
  places?: PlaceRecord[];
  volunteers?: VolunteerRecord[];
}

export function createRegistryStore(now: () => number = Date.now, seed: SeedData = {}) {
  const places = new Map<string, PlaceRecord>((seed.places ?? []).map((p) => [p.id, p]));
  const volunteers = new Map<string, VolunteerRecord[]>();
  for (const v of seed.volunteers ?? []) {
    const list = volunteers.get(v.orgId) ?? [];
    list.push(v);
    volunteers.set(v.orgId, list);
  }
  const adminSessions = new Map<string, number>(); // token -> expiresAt
  const orgSessions = new Map<string, { orgId: string; until: number }>();

  function sweep() {
    const t = now();
    for (const [k, until] of adminSessions) if (until < t) adminSessions.delete(k);
    for (const [k, s] of orgSessions) if (s.until < t) orgSessions.delete(k);
  }

  function checkAdmin(token: unknown): boolean {
    if (typeof token !== 'string') return false;
    const until = adminSessions.get(token);
    return until !== undefined && until >= now();
  }

  function checkOrg(token: unknown): PlaceRecord | null {
    if (typeof token !== 'string') return null;
    const s = orgSessions.get(token);
    if (!s || s.until < now()) return null;
    const p = places.get(s.orgId);
    if (!p || p.status !== 'approved' || isRequalifyExpired(p.requalifyBy, now())) return null;
    return p;
  }

  function listPublicPlaces(filter: { region?: string; zone?: string } = {}): PublicPlace[] {
    const t = now();
    const region = filter.region?.trim();
    const zone = filter.zone?.trim();
    const out: PublicPlace[] = [];
    for (const p of places.values()) {
      if (p.status !== 'approved') continue;
      if (isRequalifyExpired(p.requalifyBy, t)) continue;
      if (region && p.region !== region) continue;
      if (zone && p.zone !== zone) continue;
      out.push(toPublicPlace(p));
    }
    return out;
  }

  function applyPlace(raw: Partial<PlaceApplicationInput>): { ok: true; place: PlaceRecord } | { ok: false; error: string } {
    if (!raw.type || !PLACE_TYPES.includes(raw.type)) return { ok: false, error: 'Choose a place type.' };
    if (!raw.name?.trim()) return { ok: false, error: 'Organisation or place name is required.' };
    if (!raw.region?.trim() || !raw.zone?.trim()) return { ok: false, error: 'Region and zone are required.' };
    if (!raw.contactPhone?.trim()) return { ok: false, error: 'Organisation contact phone is required.' };
    if (!raw.focalRole?.trim()) return { ok: false, error: 'Focal person role is required.' };
    if (!raw.languages?.length) return { ok: false, error: 'Choose at least one language.' };
    if (!raw.services?.length) return { ok: false, error: 'Choose at least one service offered.' };
    const ag = raw.agreements;
    if (!ag?.confidentiality || !ag?.consentBeforeContact || !ag?.trainingDoneOrPlanned) {
      return { ok: false, error: 'All three safety agreements must be ticked.' };
    }
    const t = now();
    const rec: PlaceRecord = {
      id: `reg-${randHex(6)}`,
      type: raw.type,
      name: raw.name.trim(),
      region: raw.region.trim(),
      zone: raw.zone.trim(),
      addressNote: (raw.addressNote ?? '').trim(),
      hours: (raw.hours ?? '').trim(),
      languages: raw.languages.filter((l) => REG_LANGS.includes(l)),
      services: raw.services.filter((s) => SERVICES_OFFERED.includes(s)),
      contactPhone: raw.contactPhone.trim(),
      focalRole: raw.focalRole.trim(),
      agreements: { ...ag },
      status: 'submitted',
      submittedAt: t,
      updatedAt: t,
    };
    places.set(rec.id, rec);
    return { ok: true, place: rec };
  }

  function reviewPlace(
    id: string,
    nextStatus: RegStatus,
    opts: { reason?: string; requalifyBy?: string } = {},
  ): { ok: true; place: PlaceRecord } | { ok: false; error: string } {
    const p = places.get(id);
    if (!p) return { ok: false, error: 'Application not found.' };

    if (nextStatus === 'phone_check') {
      if (p.status !== 'submitted' && p.status !== 'phone_check') {
        return { ok: false, error: 'Only submitted applications can move to phone check.' };
      }
      p.status = 'phone_check';
      p.updatedAt = now();
      return { ok: true, place: p };
    }

    if (nextStatus === 'approved') {
      if (p.status !== 'phone_check' && p.status !== 'approved') {
        return { ok: false, error: 'Complete the phone check before approving.' };
      }
      const reqDate = opts.requalifyBy?.trim() || p.requalifyBy || oneYearLater(now());
      if (!/^\d{4}-\d{2}-\d{2}$/.test(reqDate)) {
        return { ok: false, error: 'Requalify date must be YYYY-MM-DD.' };
      }
      p.status = 'approved';
      p.requalifyBy = reqDate;
      p.declineReason = undefined;
      if (!p.orgCode) p.orgCode = makeOrgCode();
      p.updatedAt = now();
      return { ok: true, place: p };
    }

    if (nextStatus === 'declined') {
      if (!opts.reason?.trim()) return { ok: false, error: 'A decline reason is required.' };
      p.status = 'declined';
      p.declineReason = opts.reason.trim();
      p.updatedAt = now();
      return { ok: true, place: p };
    }

    return { ok: false, error: 'Unsupported status transition.' };
  }

  function addVolunteerForOrg(org: PlaceRecord, raw: Partial<VolunteerInput>): { ok: true; volunteer: VolunteerRecord } | { ok: false; error: string } {
    if (!raw.role || !VOLUNTEER_ROLES.includes(raw.role)) return { ok: false, error: 'Choose a volunteer role.' };
    if (!raw.trainingDate?.trim()) return { ok: false, error: 'Training date is required.' };
    if (!raw.area?.trim()) return { ok: false, error: 'Area (woreda or zone) is required.' };
    if (!raw.dutyDays?.trim()) return { ok: false, error: 'Duty days are required.' };
    const v: VolunteerRecord = {
      id: `vol-${randHex(6)}`,
      orgId: org.id,
      role: raw.role,
      trainingDate: raw.trainingDate.trim(),
      area: raw.area.trim(),
      dutyDays: raw.dutyDays.trim(),
      addedAt: now(),
    };
    const list = volunteers.get(org.id) ?? [];
    list.unshift(v);
    volunteers.set(org.id, list);
    return { ok: true, volunteer: v };
  }

  async function handle(
    method: string,
    path: string,
    body: Record<string, unknown> = {},
    query: { region?: string; zone?: string } = {},
  ): Promise<Res> {
    sweep();

    if (method === 'GET' && path === '/api/registry/places') {
      return { status: 200, body: { places: listPublicPlaces(query) } };
    }

    if (method === 'POST' && path === '/api/registry/apply') {
      const res = applyPlace(body as Partial<PlaceApplicationInput>);
      if (!res.ok) return { status: 400, body: { error: res.error } };
      return { status: 201, body: { place: res.place } };
    }

    if (method === 'POST' && path === '/api/registry/admin/login') {
      if (body.user === ADMIN_USER && body.pass === ADMIN_PASS) {
        const token = randHex(16);
        adminSessions.set(token, now() + SESSION_TTL_MS);
        return { status: 200, body: { token } };
      }
      return { status: 401, body: { error: 'Wrong admin username or password.' } };
    }

    if (method === 'POST' && path === '/api/registry/admin/list') {
      if (!checkAdmin(body.token)) return { status: 401, body: { error: 'Sign in as admin first.' } };
      return { status: 200, body: { places: Array.from(places.values()) } };
    }

    if (method === 'POST' && path === '/api/registry/admin/review') {
      if (!checkAdmin(body.token)) return { status: 401, body: { error: 'Sign in as admin first.' } };
      const res = reviewPlace(String(body.id ?? ''), body.status as RegStatus, {
        reason: typeof body.reason === 'string' ? body.reason : undefined,
        requalifyBy: typeof body.requalifyBy === 'string' ? body.requalifyBy : undefined,
      });
      if (!res.ok) return { status: 400, body: { error: res.error } };
      return { status: 200, body: { place: res.place } };
    }

    if (method === 'POST' && path === '/api/registry/org/login') {
      const code = typeof body.orgCode === 'string' ? body.orgCode.trim().toUpperCase() : '';
      const t = now();
      const org = Array.from(places.values()).find((p) => p.orgCode?.toUpperCase() === code);
      if (!org || org.status !== 'approved' || isRequalifyExpired(org.requalifyBy, t)) {
        return { status: 401, body: { error: 'Code not active. Only approved, in-date organisations can sign in.' } };
      }
      const token = randHex(16);
      orgSessions.set(token, { orgId: org.id, until: t + SESSION_TTL_MS });
      return { status: 200, body: { token, place: org } };
    }

    if (method === 'POST' && path === '/api/registry/org/volunteers') {
      const org = checkOrg(body.token);
      if (!org) return { status: 401, body: { error: 'Organisation session not active.' } };
      return { status: 200, body: { volunteers: volunteers.get(org.id) ?? [] } };
    }

    if (method === 'POST' && path === '/api/registry/org/volunteers/add') {
      const org = checkOrg(body.token);
      if (!org) return { status: 401, body: { error: 'Organisation session not active.' } };
      const res = addVolunteerForOrg(org, body as Partial<VolunteerInput>);
      if (!res.ok) return { status: 400, body: { error: res.error } };
      return { status: 201, body: { volunteer: res.volunteer } };
    }

    return { status: 404, body: { error: 'Not found' } };
  }

  return { handle, listPublicPlaces, applyPlace, reviewPlace };
}

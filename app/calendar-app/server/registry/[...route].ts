import { createRegistryStore } from '../../../shared/registry-store.js';

// Registration portal routes on Vercel (/api/registry/*). Demo rehearsal: in memory with a synthetic seed, so the
// Admin and volunteer tabs work; new entries last while this function stays warm. A pilot would use Upstash.
const t = Date.now();
const store = createRegistryStore(Date.now, {
  places: [
    {
      id: 'reg-demo-01',
      type: 'legal_aid',
      name: 'Sample legal aid desk (SYNTHETIC, not a real service)',
      region: 'addis-ababa',
      zone: 'Kirkos',
      addressNote: 'Near Stadium, ground floor office',
      hours: 'Mon to Fri, 08:30 to 17:00',
      languages: ['am', 'om', 'ti', 'en'],
      services: ['legal', 'talk', 'safe_place'],
      contactPhone: '+251-11-000-7711',
      focalRole: 'Legal aid coordinator',
      agreements: { confidentiality: true, consentBeforeContact: true, trainingDoneOrPlanned: true },
      status: 'approved',
      orgCode: 'LEGAL-DEMO-01',
      requalifyBy: '2027-12-01',
      submittedAt: t - 86400_000,
      updatedAt: t - 3600_000,
    },
    {
      id: 'reg-demo-03',
      type: 'clinic',
      name: 'Sample health centre women desk (SYNTHETIC, not a real service)',
      region: 'addis-ababa',
      zone: 'Lideta',
      addressNote: 'Ground floor, room 3',
      hours: 'Every day, 08:00 to 20:00',
      languages: ['am', 'om', 'en'],
      services: ['health', 'talk'],
      contactPhone: '+251-11-000-0103',
      focalRole: 'Women desk nurse',
      agreements: { confidentiality: true, consentBeforeContact: true, trainingDoneOrPlanned: true },
      status: 'approved',
      orgCode: 'HEALTH-DEMO-02',
      requalifyBy: '2027-12-01',
      submittedAt: t - 2 * 86400_000,
      updatedAt: t - 7200_000,
    },
    {
      id: 'reg-demo-02',
      type: 'safe_point',
      name: 'Mercato Women Cooperative Corner (SYNTHETIC)',
      region: 'addis-ababa',
      zone: 'Addis Ketema',
      addressNote: 'Main textile lane, shop 14',
      hours: 'Mon to Sat, 09:00 to 18:00',
      languages: ['am', 'om'],
      services: ['safe_rest', 'talk'],
      contactPhone: '+251-11-000-0102',
      focalRole: 'Cooperative chair',
      agreements: { confidentiality: true, consentBeforeContact: true, trainingDoneOrPlanned: true },
      status: 'submitted',
      submittedAt: t - 1800_000,
      updatedAt: t - 1800_000,
    },
  ],
  volunteers: [
    {
      id: 'vol-demo-02',
      orgId: 'reg-demo-03',
      role: 'walk_with_her',
      trainingDate: '2026-11-20',
      area: 'Lideta, Woreda 2',
      dutyDays: 'Tue and Thu (daytime)',
      addedAt: t - 7200_000,
    },
    {
      id: 'vol-demo-01',
      orgId: 'reg-demo-01',
      role: 'walk_with_her',
      trainingDate: '2026-11-15',
      area: 'Kirkos, Woreda 2',
      dutyDays: 'Mon, Wed, Fri (daytime)',
      addedAt: t - 3600_000,
    },
  ],
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    let body: Record<string, unknown> = {};
    if (request.method !== 'GET') {
      const text = await request.text();
      if (text.length > 8192) return json(413, { error: 'too_large' });
      try { body = text ? JSON.parse(text) as Record<string, unknown> : {}; } catch { return json(400, { error: 'bad json' }); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return json(400, { error: 'bad json' });
    }
    try {
      // Vercel served 404 for two level paths (/api/registry/admin/login) on this catch all file, so the page sends
      // them as /api/registry/go?p=admin/login (6 Dec). Old paths still work where the host allows them.
      const p = url.searchParams.get('p');
      const path = p && /^[a-z]+(\/[a-z]+){0,2}$/.test(p) ? '/api/registry/' + p : url.pathname;
      const out = await store.handle(request.method, path, body, {
        region: url.searchParams.get('region') ?? undefined, zone: url.searchParams.get('zone') ?? undefined,
      });
      return json(out.status, out.body);
    } catch {
      return json(503, { error: 'unavailable' });
    }
  },
};

// Dev-only Vite plugin for /api/registry/* (TASK-005).
// Synthetic demo seed so Admin and Our volunteers tabs work out of the box.
import type { Plugin } from 'vite';
import { createRegistryStore } from '../../shared/registry-store.js';

export function registerApi(): Plugin {
  return {
    name: 'register-api',
    configureServer(server) {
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

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '';
        const qIdx = rawUrl.indexOf('?');
        const path = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
        if (!path.startsWith('/api/registry/')) return next();

        const params = new URLSearchParams(qIdx >= 0 ? rawUrl.slice(qIdx + 1) : '');
        let raw = '';
        for await (const chunk of req) raw += chunk;
        let body: Record<string, unknown> = {};
        try {
          body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
        } catch {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          return res.end('{"error":"bad json"}');
        }

        const out = await store.handle(req.method ?? 'GET', path, body, {
          region: params.get('region') ?? undefined,
          zone: params.get('zone') ?? undefined,
        });
        res.statusCode = out.status;
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(out.body));
      });
    },
  };
}

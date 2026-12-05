import { reportVercelRoute } from '../../../shared/report-http.js';

// One function for every partner route (Vercel Hobby allows 12 functions per deployment). Same handlers as before.
const routes: Record<string, { fetch(request: Request): Promise<Response> }> = {
  '/api/partner/access': reportVercelRoute('POST', '/api/partner/access'),
  '/api/partner/action': reportVercelRoute('POST', '/api/partner/action'),
  '/api/partner/inbox': reportVercelRoute('POST', '/api/partner/inbox'),
  '/api/partner/list': reportVercelRoute('GET', '/api/partner/list'),
  '/api/partner/login': reportVercelRoute('POST', '/api/partner/login'),
  '/api/partner/logout': reportVercelRoute('POST', '/api/partner/logout'),
};

export default {
  fetch(request: Request): Promise<Response> | Response {
    const route = routes[new URL(request.url).pathname];
    return route ? route.fetch(request)
      : new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  },
};

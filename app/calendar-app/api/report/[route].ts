import { reportVercelRoute } from '../../../shared/report-http.js';

// One function for every report route (Vercel Hobby allows 12 functions per deployment). Same handlers as before.
const routes: Record<string, { fetch(request: Request): Promise<Response> }> = {
  '/api/report/send': reportVercelRoute('POST', '/api/report/send'),
  '/api/report/status': reportVercelRoute('POST', '/api/report/status'),
  '/api/report/withdraw': reportVercelRoute('POST', '/api/report/withdraw'),
};

export default {
  fetch(request: Request): Promise<Response> | Response {
    const route = routes[new URL(request.url).pathname];
    return route ? route.fetch(request)
      : new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  },
};

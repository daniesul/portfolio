// GET /r/{company}/{medium}[/{page}]  (vercel.json rewrites it to /api/r?path=...)
// Temporary (307) redirect to an approved portfolio page with UTM tags.
// Anything invalid is a 404. The tables live in api/_lib/short-links.js.
import { resolveShortLink } from './_lib/short-links.js';

const HEADERS = {
  'Cache-Control': 'no-store',          // temporary: mapping changes apply immediately
  'X-Robots-Tag': 'noindex, nofollow'   // keep short links out of search results
};

function notFound() {
  return new Response('Not found', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', ...HEADERS }
  });
}

async function handle(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD', ...HEADERS } });
  }
  const path = new URL(request.url).searchParams.get('path');
  const location = resolveShortLink(path);
  if (!location) return notFound();
  return new Response(null, { status: 307, headers: { Location: location, ...HEADERS } });
}

// Vercel Web Standard export (same style as api/playbook.js).
export default { fetch: handle };

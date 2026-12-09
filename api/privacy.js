// POST /api/privacy  (form from /privacy)
// Saves the visitor's tracking choices in the first-party cookie ds_privacy and sends them back to
// /privacy. The cookie is set here, in an HTTP header, rather than by script: browsers such as Safari
// limit cookies written by script to 7 days, while a cookie set by the site's own server lasts the
// full 12 months. Shared by danielsullivanportfolio.com and its subdomains (the demos).
// Value: "v1" followed by "-service" for every service that is OFF (public/privacy-gate.js reads it).
// Nothing is logged or stored besides the cookie.
import { buildCookieValue, SERVICES } from './_lib/privacy.js';

const BASE = 'danielsullivanportfolio.com';
const MAX_AGE = 365 * 24 * 60 * 60;
const NO_STORE = { 'Cache-Control': 'no-store' };

function cookieFor(url, value) {
  const host = url.hostname;
  const domain = host === BASE || host.endsWith('.' + BASE) ? `; Domain=${BASE}` : '';
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return `ds_privacy=${value}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}${domain}`;
}

async function handle(request) {
  const url = new URL(request.url);
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST', ...NO_STORE } });
  }
  // Only the site's own page may change the choice.
  const origin = request.headers.get('origin');
  if (origin) {
    let ok = false;
    try { ok = new URL(origin).host === url.host; } catch { ok = false; }
    if (!ok) return new Response('Forbidden', { status: 403, headers: NO_STORE });
  }
  let form;
  try { form = await request.formData(); } catch { return new Response('Bad request', { status: 400, headers: NO_STORE }); }
  const action = String(form.get('action') || 'save');
  let allowed;
  if (action === 'optout') allowed = [];
  else if (action === 'allow') allowed = SERVICES.slice();
  else allowed = SERVICES.filter((s) => form.get('allow_' + s) !== null);
  const value = buildCookieValue(allowed);
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  const headers = { 'Set-Cookie': cookieFor(url, value), ...NO_STORE };
  if (wantsJson) {
    return new Response(JSON.stringify({ cookie: value }), { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } });
  }
  return new Response(null, { status: 303, headers: { ...headers, Location: '/privacy?saved=1' } });
}

export default { fetch: handle };

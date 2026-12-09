// Run with: node --test tests/privacy-site.test.mjs
// Tests POST /api/privacy (the function behind the form on /privacy) and the /privacy page itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import handler from '../api/privacy.js';
import { buildCookieValue } from '../api/_lib/privacy.js';

const page = readFileSync(new URL('../privacy.html', import.meta.url), 'utf8');
const GATE = readFileSync(new URL('../assets/privacy-gate.js', import.meta.url), 'utf8');

function post(fields, { url = 'https://danielsullivanportfolio.com/api/privacy', headers = {}, method = 'POST' } = {}) {
  const body = new URLSearchParams(fields);
  return handler.fetch(new Request(url, { method, body: method === 'POST' ? body : undefined, headers: { 'content-type': 'application/x-www-form-urlencoded', origin: new URL(url).origin, ...headers } }));
}
const cookieOf = (res) => res.headers.get('set-cookie');
const valueOf = (res) => /ds_privacy=([^;]*)/.exec(cookieOf(res))[1];

test('API: saving with every box ticked stores "v1" (everything on) for 12 months, shared across the subdomains', async () => {
  const res = await post({ action: 'save', allow_ga: 'on', allow_clarity: 'on', allow_outreach: 'on', allow_engagement: 'on' });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/privacy?saved=1');
  const c = cookieOf(res);
  assert.equal(valueOf(res), 'v1');
  assert.match(c, /Max-Age=31536000/); assert.match(c, /Path=\//); assert.match(c, /SameSite=Lax/); assert.match(c, /; Secure/); assert.match(c, /Domain=danielsullivanportfolio\.com/);
  assert.ok(!/HttpOnly/i.test(c), 'the gate has to read it');
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('API: unticked boxes become the services that are off', async () => {
  assert.equal(valueOf(await post({ action: 'save', allow_clarity: 'on', allow_outreach: 'on', allow_engagement: 'on' })), 'v1-ga');
  assert.equal(valueOf(await post({ action: 'save', allow_ga: 'on', allow_clarity: 'on' })), 'v1-outreach-engagement');
  assert.equal(valueOf(await post({ action: 'save' })), 'v1-ga-clarity-outreach-engagement');
});

test('API: engagement cannot be on without outreach measurement', async () => {
  assert.equal(valueOf(await post({ action: 'save', allow_ga: 'on', allow_clarity: 'on', allow_engagement: 'on' })), 'v1-outreach-engagement');
  assert.equal(buildCookieValue(['engagement']), 'v1-ga-clarity-outreach-engagement');
});

test('API: "Turn off all tracking" and "Allow all" ignore the boxes', async () => {
  assert.equal(valueOf(await post({ action: 'optout', allow_ga: 'on', allow_clarity: 'on', allow_outreach: 'on', allow_engagement: 'on' })), 'v1-ga-clarity-outreach-engagement');
  assert.equal(valueOf(await post({ action: 'allow' })), 'v1');
});

test('API: unknown fields and services cannot end up in the cookie', async () => {
  const v = valueOf(await post({ action: 'save', allow_ga: 'on', allow_evil: 'on', 'allow_ga; Domain=evil.com': 'on', extra: '1\r\nSet-Cookie: x=1' }));
  assert.equal(v, 'v1-clarity-outreach-engagement');
  assert.ok(!/evil|\r|\n/.test(cookieOf(await post({ action: 'save', allow_evil: 'on' }))));
});

test('API: the Domain attribute is only used on the real site, never on previews or localhost', async () => {
  for (const host of ['my-branch-daniesul.vercel.app', 'localhost:3000']) {
    const url = (host.startsWith('localhost') ? 'http://' : 'https://') + host + '/api/privacy';
    const c = cookieOf(await post({ action: 'allow' }, { url }));
    assert.ok(!/Domain=/.test(c), host);
  }
  assert.match(cookieOf(await post({ action: 'allow' }, { url: 'https://www.danielsullivanportfolio.com/api/privacy' })), /Domain=danielsullivanportfolio\.com/);
  assert.ok(!/Secure/.test(cookieOf(await post({ action: 'allow' }, { url: 'http://localhost:3000/api/privacy' }))), 'http cannot carry Secure cookies');
});

test('API: only POST, only from the site\'s own pages', async () => {
  assert.equal((await post({}, { method: 'GET' })).status, 405);
  assert.equal((await post({ action: 'optout' }, { headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await post({ action: 'optout' }, { headers: { origin: 'null' } })).status, 403);
  const noOrigin = await handler.fetch(new Request('https://danielsullivanportfolio.com/api/privacy', { method: 'POST', body: new URLSearchParams({ action: 'allow' }) }));
  assert.equal(noOrigin.status, 303, 'a plain form post without an Origin header still works');
});

test('API: JSON answer for script callers', async () => {
  const res = await post({ action: 'optout' }, { headers: { accept: 'application/json' } });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { cookie: 'v1-ga-clarity-outreach-engagement' });
  assert.ok(cookieOf(res));
});

test('API round trip: the cookie the server sets is read back by the gate on a demo subdomain', async () => {
  const res = await post({ action: 'save', allow_clarity: 'on' });
  const value = valueOf(res);
  const loaded = [];
  const ctx = {
    location: { hostname: 'planning-framework-demo.danielsullivanportfolio.com', protocol: 'https:', pathname: '/', search: '', hash: '' },
    history: { replaceState() {} }, navigator: {}, localStorage: { removeItem() {} },
    document: { cookie: 'ds_privacy=' + value, createElement: () => ({}), head: { appendChild: (e) => loaded.push(e.src) }, getElementsByTagName: () => [{ parentNode: { insertBefore: (e) => loaded.push(e.src) } }] },
    Date, Array, Object, String, Number, RegExp, decodeURIComponent, encodeURIComponent, JSON, Math
  };
  ctx.window = ctx;
  vm.runInNewContext(GATE, ctx);
  assert.deepEqual(loaded.map((s) => s.split('/')[2]), ['www.clarity.ms']);
  assert.equal(ctx.dsPrivacy.allows('ga'), false);
  assert.equal(ctx.dsPrivacy.allows('outreach'), false);
});

// ---------------- the page ----------------
test('PAGE: the form posts to the API and every control has a label, a legend and a status area', () => {
  assert.match(page, /<form method="post" action="\/api\/privacy"/);
  assert.match(page, /<fieldset>\s*<legend>Allow these services<\/legend>/);
  for (const id of ['ga', 'clarity', 'outreach', 'engagement']) {
    assert.match(page, new RegExp(`<input type="checkbox" id="allow_${id}" name="allow_${id}" checked>`));
    assert.match(page, new RegExp(`<label for="allow_${id}">`));
  }
  for (const v of ['save', 'optout', 'allow']) assert.match(page, new RegExp(`<button class="btn[^"]*" type="submit" name="action" value="${v}">`));
  assert.match(page, /<p id="status" role="status" tabindex="-1">/);
  assert.match(page, /<a class="skip" href="#main">/);
  assert.match(page, /<html lang="en">/);
  assert.match(page, /<main id="main" tabindex="-1">/);
});

test('PAGE: the notice covers every tool, the cookies, the link number, GPC and DNT, retention and contact', () => {
  const text = page.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  for (const needle of ['Google Analytics', 'Microsoft Clarity', 'Outreach link measurement', 'Engagement measurement',
    'ds_privacy', 'ds_outreach', '_ga', '_clck', 'Global Privacy Control', 'Do Not Track', '12 months', '90 days',
    'removes the number from the address', 'Names never appear', 'does not sell', 'contact@danielsullivanportfolio.com', 'Effective December 9, 2026'])
    assert.ok(text.includes(needle) || text.includes(needle.replace('does not sell', 'do not sell')), needle);
  assert.ok(/I do not sell your information/.test(text));
});

test('PAGE: retention and limits are stated as they are configured, and the Sheet policy is not claimed as enforced', () => {
  const text = page.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  for (const needle of ['event data and user data are kept for 2 months', 'not restarted by a returning visit', 'strict masking mode', 'utm_content',
    '30 days', 'up to 9 months', 'Heatmaps and click data are kept for 9 months', 'that is not in place yet', 'There is no automatic deletion today',
    'does not delete what was already collected', 'stop only when that tab loads another page', 'clear cookies', 'Server logs'])
    assert.ok(text.includes(needle), needle);
  assert.ok(!/shortest periods/.test(text), 'old unverified retention claim removed');
  assert.ok(!/12 months from the visit\.\s*A scheduled/.test(text), 'no claim that the purge runs');
});

test('PAGE: no banner, dialog or pop-up on any page', () => {
  assert.ok(!/<dialog|role="dialog"|aria-modal|cookie-banner|consent-banner/i.test(page));
});

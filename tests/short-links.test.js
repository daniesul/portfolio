// Run with: npm test   (Node's built-in test runner, no dependencies)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolveShortLink, MEDIUMS, PAGES, ALLOWED_HOSTS, RECIPIENT_RE } from '../api/_lib/short-links.js';
import handler from '../api/r.js';

const SITE = 'https://danielsullivanportfolio.com';
const call = (path, method = 'GET') =>
  handler.fetch(new Request(`${SITE}/api/r?path=${encodeURIComponent(path)}`, { method }));

test('example from the brief: company + medium only goes to the homepage', () => {
  assert.equal(resolveShortLink('spacex/l'),
    `${SITE}/?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach`);
});

test('every medium code decodes', () => {
  assert.match(resolveShortLink('acme/e'), /utm_medium=email&/);
  assert.match(resolveShortLink('acme/r'), /utm_medium=resume&/);
  assert.match(resolveShortLink('acme/l'), /utm_medium=linkedin-message&/);
});

test('page codes go to the right page with UTMs', () => {
  assert.equal(resolveShortLink('acme/e/pf'),
    `${SITE}/global-planning-framework?utm_source=acme&utm_medium=email&utm_campaign=outreach`);
  assert.equal(resolveShortLink('talon-one/r/abm'),
    `${SITE}/competitive-displacement-abm?utm_source=talon-one&utm_medium=resume&utm_campaign=outreach`);
});

test('planning demo subdomain (pd) keeps the UTMs', () => {
  assert.equal(resolveShortLink('acme/l/pd'),
    'https://planning-framework-demo.danielsullivanportfolio.com/?utm_source=acme&utm_medium=linkedin-message&utm_campaign=outreach');
});

test('homepage section codes put the query before the #fragment', () => {
  assert.equal(resolveShortLink('acme/l/ld'),
    `${SITE}/?utm_source=acme&utm_medium=linkedin-message&utm_campaign=outreach#leadership`);
});

test('new company names work with no configuration; case and one trailing slash are tolerated', () => {
  assert.match(resolveShortLink('brand-new-co-42/e'), /utm_source=brand-new-co-42&/);
  assert.match(resolveShortLink('SpaceX/L/PF'), /global-planning-framework\?utm_source=spacex&utm_medium=linkedin-message/);
  assert.match(resolveShortLink('acme/e/'), /utm_source=acme&/);
});

test('recipient: company-level links have no utm_content', () => {
  for (const p of ['spacex/l', 'spacex/l/pf', 'spacex/e/pd', 'spacex/r/ld']) {
    assert.equal(new URL(resolveShortLink(p)).searchParams.has('utm_content'), false, p);
  }
});

test('recipient: /p1 on the homepage', () => {
  assert.equal(resolveShortLink('spacex/l/p1'),
    `${SITE}/?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach&utm_content=1`);
});

test('recipient: page + recipient matches the example in the brief', () => {
  assert.equal(resolveShortLink('spacex/l/pf/p2'),
    `${SITE}/global-planning-framework?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach&utm_content=2`);
});

test('recipient: works on the planning demo subdomain and on #fragment pages', () => {
  assert.equal(resolveShortLink('acme/e/pd/p12'),
    'https://planning-framework-demo.danielsullivanportfolio.com/?utm_source=acme&utm_medium=email&utm_campaign=outreach&utm_content=12');
  assert.equal(resolveShortLink('acme/r/ld/p7'),
    `${SITE}/?utm_source=acme&utm_medium=resume&utm_campaign=outreach&utm_content=7#leadership`);
});

test('recipient: large ids, case, trailing slash', () => {
  assert.match(resolveShortLink('acme/l/p123456789'), /utm_content=123456789$/);
  assert.match(resolveShortLink('Acme/L/PF/P3/'), /global-planning-framework\?utm_source=acme&utm_medium=linkedin-message&utm_campaign=outreach&utm_content=3$/);
});

test('recipient: invalid ids and layouts return null (404)', () => {
  const bad = [
    'acme/l/p0', 'acme/l/p00', 'acme/l/p01', 'acme/l/p-1', 'acme/l/p', 'acme/l/p1.5', 'acme/l/p1e3',
    'acme/l/p+1', 'acme/l/p 1', 'acme/l/p1234567890', 'acme/l/1', 'acme/l/pf/1', 'acme/l/pf/p',
    'acme/l/pf/p0', 'acme/l/pf/pg', 'acme/l/p1/pf', 'acme/l/p1/p2', 'acme/l/pf/p1/p2', 'acme/l/pf/p1/extra',
    'acme/l//p1', 'acme/l/pf//p1', 'acme/l/pf/p1%2F', 'acme/l/pf/p1?utm_content=9', 'acme/l/pf/Jane-Doe',
    'acme/l/jane', 'acme/l/pf/p9999999999999999999999'
  ];
  for (const p of bad) assert.equal(resolveShortLink(p), null, `should reject: ${JSON.stringify(p)}`);
});

test('no page code can be mistaken for a recipient code', () => {
  for (const k of Object.keys(PAGES)) assert.equal(RECIPIENT_RE.test(k), false, k);
});

test('handler: recipient links redirect; invalid recipient is a 404', async () => {
  const ok = await call('spacex/l/pf/p2');
  assert.equal(ok.status, 307);
  assert.match(ok.headers.get('location'), /global-planning-framework\?.*utm_content=2$/);
  assert.equal((await call('spacex/l/pf/p0')).status, 404);
  assert.equal((await call('spacex/l/p1/pf')).status, 404);
});

test('invalid input returns null (404)', () => {
  const bad = [
    '', 'acme', 'acme/x', 'acme/e/zz', 'acme/e/pf/extra', 'acme/e/pf/extra/more', '/e', '/acme/e',
    '-acme/e', 'acme-/e', 'ac me/e', 'acme_co/e', 'acme.com/e', 'a'.repeat(41) + '/e',
    'acme/e/https://evil.com', 'acme/e/%2F%2Fevil.com', 'acme/e/..', 'acme//pf',
    'acme/e/__proto__', 'acme/__proto__', 'constructor/e/constructor', 'acme/e/toString',
    'acme%0d%0aSet-Cookie/e', 'acme/e/pf?x=1', 'acme/e/pf#x'
  ];
  for (const p of bad) assert.equal(resolveShortLink(p), null, `should reject: ${JSON.stringify(p)}`);
  assert.equal(resolveShortLink(undefined), null);
  assert.equal(resolveShortLink(null), null);
});

test('every destination is on an approved host over https', () => {
  for (const code of ['', ...Object.keys(PAGES)]) {
    const loc = resolveShortLink(code ? `acme/e/${code}` : 'acme/e');
    const u = new URL(loc);
    assert.equal(u.protocol, 'https:');
    assert.ok(ALLOWED_HOSTS.has(u.hostname), `${code} -> ${u.hostname}`);
    assert.equal(u.searchParams.get('utm_campaign'), 'outreach');
    assert.equal(u.searchParams.get('utm_source'), 'acme');
  }
});

test('codes are lowercase letters/digits and none collide with medium codes', () => {
  for (const k of Object.keys(PAGES)) assert.match(k, /^[a-z0-9]+$/);
  assert.equal(new Set(Object.keys(PAGES)).size, Object.keys(PAGES).length);
  assert.deepEqual(Object.keys(MEDIUMS).sort(), ['e', 'l', 'r']);
});

test('every main-site destination is a real page in this repo, and every public page has a code', () => {
  const targets = new Set();
  for (const v of Object.values(PAGES)) {
    if (!v.startsWith('/')) continue;
    const path = v.split('#')[0];
    targets.add(path);
    if (path !== '/') assert.ok(existsSync(`${path.slice(1)}.html`), `missing page for ${v}`);
  }
  const sitemap = readFileSync('sitemap.xml', 'utf8');
  for (const [, p] of sitemap.matchAll(/<loc>https:\/\/danielsullivanportfolio\.com(\/[^<]*)<\/loc>/g)) {
    assert.ok(p === '/' || targets.has(p), `sitemap page has no short code: ${p}`);
  }
});

test('vercel.json keeps clean URLs and routes /r/* to the function', () => {
  const cfg = JSON.parse(readFileSync('vercel.json', 'utf8'));
  assert.equal(cfg.cleanUrls, true);
  assert.equal(cfg.trailingSlash, false);
  assert.deepEqual(cfg.rewrites, [{ source: '/r/:path*', destination: '/api/r?path=:path*' }]);
});

test('handler: 307 temporary redirect, not cached, not indexed', async () => {
  const res = await call('spacex/l');
  assert.equal(res.status, 307);
  assert.equal(res.headers.get('location'),
    `${SITE}/?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach`);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.match(res.headers.get('x-robots-tag'), /noindex/);
  assert.equal((await call('spacex/l', 'HEAD')).status, 307);
});

test('handler: 404 for invalid, 405 for other methods', async () => {
  for (const p of ['', 'spacex', 'spacex/q', 'spacex/l/nope', 'spacex/l/pf/x']) {
    const res = await call(p);
    assert.equal(res.status, 404, p);
    assert.equal(res.headers.get('location'), null);
  }
  assert.equal((await handler.fetch(new Request(`${SITE}/api/r`))).status, 404); // no path at all
  const post = await call('spacex/l', 'POST');
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('location'), null);
});

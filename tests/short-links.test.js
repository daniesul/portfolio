// Run with: npm test   (Node's built-in test runner, no dependencies)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolveShortLink, MEDIUMS, PAGES, ALLOWED_HOSTS } from '../api/_lib/short-links.js';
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

test('invalid input returns null (404)', () => {
  const bad = [
    '', 'acme', 'acme/x', 'acme/e/zz', 'acme/e/pf/extra', '/e', '/acme/e',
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

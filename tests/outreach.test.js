// Run with: node --test tests/outreach.test.js
// To check a demo repo's copy of the same code, point OUTREACH_FILE at it, e.g.
//   OUTREACH_FILE=../event-pipeline-estimator/public/outreach.js node --test tests/outreach.test.js
// Runs the real outreach-alert code from assets/site.js in a sandbox with a fake browser
// and checks which links trigger an alert message. sendBeacon and fetch are stubs that just
// record the message, so no request ever leaves the sandbox and no real email can be triggered.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const file = process.env.OUTREACH_FILE || new URL('../assets/site.js', import.meta.url);
const src = readFileSync(file, 'utf8');
// The portfolio keeps makeOutreach inside assets/site.js; the demos' public/outreach.js
// is a small wrapper that calls it at load and exposes window.dsOutreach.
const isDemo = src.includes('window.dsOutreach = makeOutreach(');
const start = src.indexOf('function makeOutreach');
const end = src.indexOf('var outreach = makeOutreach');
assert.ok(start > 0 && (isDemo || end > start), 'could not find makeOutreach in ' + file);
const code = isDemo ? src : `(function(){ ${src.slice(start, end)}; return makeOutreach; })()`;

// A tiny fake browser. `jar` and `clock` persist across page loads, like a real visitor.
function visitor() {
  const jar = {};
  const sent = [];
  const clock = { now: 1_800_000_000_000 };
  function load(url, host = 'danielsullivanportfolio.com') {
    const u = new URL(url);
    const ctx = {
      location: { search: u.search, hostname: host, protocol: 'https:', pathname: u.pathname },
      document: {
        get cookie() { return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '); },
        set cookie(s) { const [kv] = s.split(';'); const i = kv.indexOf('='); jar[kv.slice(0, i)] = kv.slice(i + 1); }
      },
      localStorage: { getItem: () => null, removeItem() {} },
      navigator: { sendBeacon: (_e, body) => { sent.push(JSON.parse(body)); return true; } },
      matchMedia: () => ({ matches: false }),
      // the privacy gate (privacy-gate.js) is covered by tests/privacy-gate.test.mjs; here everything is allowed
      window: { matchMedia: () => ({ matches: false }), dsPrivacy: { allows: () => true, current: () => true, takeRecipient: () => '' } },
      // (demos) the file reads these too
      screen: { width: 1440, height: 900 },
      fetch: () => Promise.resolve(),
      URLSearchParams, JSON, Math, encodeURIComponent, decodeURIComponent, RegExp,
      Date: { now: () => clock.now }
    };
    let track;
    const before = sent.length;
    if (isDemo) {
      vm.runInNewContext(code, ctx);       // runs at load, like the browser
      track = ctx.window.dsOutreach;
    } else {
      track = vm.runInNewContext(code, ctx)('danielsullivanportfolio.com');
    }
    return { track, get messages() { return sent.slice(before); } };
  }
  return { load, sent, clock, jar };
}
const first = (url) => visitor().load(url).messages;

test('NEW: utm_campaign=outreach fires, account = source, channel = medium', () => {
  const m = first('https://danielsullivanportfolio.com/?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach');
  assert.equal(m.length, 1);
  assert.equal(m[0].event, 'page_view');
  assert.equal(m[0].campaign, 'spacex');   // "campaign" field carries the account in the alert payload
  assert.equal(m[0].content, 'linkedin-message');
  assert.equal(m[0].source, 'outreach');
  assert.equal(m[0].medium, 'outreach');
  assert.equal(m[0].visit_number, 1);
});

test('NEW: any medium works, including email, resume, an unknown one, or none', () => {
  for (const med of ['email', 'resume', 'linkedin-message', 'newsletter', 'x_y.z']) {
    const m = first(`https://danielsullivanportfolio.com/global-planning-framework?utm_source=acme&utm_medium=${med}&utm_campaign=outreach`);
    assert.equal(m.length, 1, med);
    assert.equal(m[0].content, med);
    assert.equal(m[0].path, '/global-planning-framework');
  }
  const none = first('https://danielsullivanportfolio.com/?utm_source=acme&utm_campaign=outreach');
  assert.equal(none.length, 1);
  assert.equal(none[0].content, '');
});

test('NEW: needs a source; case is normalised', () => {
  assert.equal(first('https://danielsullivanportfolio.com/?utm_medium=email&utm_campaign=outreach').length, 0);
  assert.equal(first('https://danielsullivanportfolio.com/?utm_source=&utm_medium=email&utm_campaign=outreach').length, 0);
  const m = first('https://danielsullivanportfolio.com/?utm_source=SpaceX&utm_medium=EMAIL&utm_campaign=Outreach');
  assert.equal(m.length, 1); assert.equal(m[0].campaign, 'spacex'); assert.equal(m[0].content, 'email');
});

test('LEGACY: utm_campaign=job-search-2026 still fires (account = source, channel = medium)', () => {
  for (const med of ['email', 'resume']) {
    const m = first(`https://danielsullivanportfolio.com/?utm_campaign=job-search-2026&utm_source=talon-one&utm_medium=${med}`);
    assert.equal(m.length, 1);
    assert.equal(m[0].campaign, 'talon-one'); assert.equal(m[0].content, med); assert.equal(m[0].source, 'job-search-2026');
  }
  const d = first('https://danielsullivanportfolio.com/docebo?utm_campaign=job-search-2026&utm_source=docebo&utm_medium=application');
  assert.equal(d[0].campaign, 'docebo'); assert.equal(d[0].content, 'application');
  assert.equal(first('https://danielsullivanportfolio.com/?utm_campaign=job-search-2027&utm_source=x&utm_medium=email').length, 1); // anything starting job-search
});

test('LEGACY: utm_medium=outreach still fires (account = campaign, channel = content)', () => {
  const m = first('https://danielsullivanportfolio.com/?utm_medium=outreach&utm_campaign=aircall&utm_content=email&utm_source=linkedin');
  assert.equal(m.length, 1);
  assert.equal(m[0].campaign, 'aircall'); assert.equal(m[0].content, 'email'); assert.equal(m[0].source, 'linkedin');
});

test('LEGACY: job-search wins when a link carries both job-search and medium=outreach', () => {
  const m = first('https://danielsullivanportfolio.com/?utm_campaign=job-search-2026&utm_source=acme&utm_medium=outreach');
  assert.equal(m[0].campaign, 'acme'); assert.equal(m[0].source, 'job-search-2026');
});

test('NO ALERT: ordinary traffic, other campaigns and look-alikes', () => {
  const urls = [
    'https://danielsullivanportfolio.com/',
    'https://danielsullivanportfolio.com/?utm_source=google&utm_medium=cpc&utm_campaign=spring-sale',
    'https://danielsullivanportfolio.com/?utm_source=acme&utm_medium=email&utm_campaign=outreach-2027',
    'https://danielsullivanportfolio.com/?utm_source=acme&utm_medium=email&utm_campaign=myoutreach',
    'https://danielsullivanportfolio.com/?utm_source=bad%20name&utm_medium=email&utm_campaign=outreach',
    'https://danielsullivanportfolio.com/?utm_campaign=outreach&utm_source=' + 'a'.repeat(81)
  ];
  for (const u of urls) assert.equal(first(u).length, 0, u);
});

test('same payload shape for new and legacy links', () => {
  const a = first('https://danielsullivanportfolio.com/?utm_source=a&utm_medium=email&utm_campaign=outreach')[0];
  const b = first('https://danielsullivanportfolio.com/?utm_campaign=job-search-2026&utm_source=a&utm_medium=email')[0];
  assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort());
});

test('visits and duplicate prevention behave as before (new link format)', () => {
  const v = visitor();
  const url = 'https://danielsullivanportfolio.com/?utm_source=spacex&utm_medium=email&utm_campaign=outreach';
  const p1 = v.load(url);
  p1.track('case_study_open', { item_name: 'Planning Framework' });
  assert.equal(p1.messages.length, 2);
  const id = p1.messages[0].visit_id;

  v.clock.now += 5 * 60 * 1000;                 // same visit: next page, no UTM tags, cookie carries it
  const p2 = v.load('https://danielsullivanportfolio.com/ai-innovation');
  assert.equal(p2.messages.length, 1);
  assert.equal(p2.messages[0].visit_id, id);
  assert.equal(p2.messages[0].visit_number, 1);

  v.clock.now += 45 * 60 * 1000;                // return after the 30 min gap: visit 2, new id
  const p3 = v.load('https://danielsullivanportfolio.com/');
  assert.equal(p3.messages[0].visit_number, 2);
  assert.notEqual(p3.messages[0].visit_id, id);

  assert.equal(p3.messages[0].campaign, 'spacex');
  assert.equal(p3.messages[0].content, 'email');
});

test('a visitor from a legacy link keeps their account when later opening a new-format link for another company', () => {
  const v = visitor();
  v.load('https://danielsullivanportfolio.com/?utm_campaign=job-search-2026&utm_source=talon-one&utm_medium=email');
  const next = v.load('https://danielsullivanportfolio.com/?utm_source=spacex&utm_medium=email&utm_campaign=outreach');
  assert.equal(next.messages[0].campaign, 'spacex');
  assert.equal(next.messages[0].visit_number, 1); // a new account starts a fresh record, same as legacy behaviour
});

test('preview deployments are marked as tests', () => {
  const m = visitor().load('https://x.vercel.app/?utm_source=a&utm_medium=email&utm_campaign=outreach', 'x.vercel.app').messages[0];
  assert.equal(m.test, true);
  assert.equal(first('https://danielsullivanportfolio.com/?utm_source=a&utm_medium=email&utm_campaign=outreach')[0].test, false);
});

// ---------- recipient IDs (utm_content on utm_campaign=outreach links) ----------
const BASE = 'https://danielsullivanportfolio.com';
const LEGACY_KEYS = ['campaign', 'content', 'detail', 'device', 'event', 'host', 'medium', 'path', 'source', 'test', 'visit_id', 'visit_number'];

test('RECIPIENT: utm_content=2 is captured and added to the payload', () => {
  const m = first(`${BASE}/global-planning-framework?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach&utm_content=2`);
  assert.equal(m.length, 1);
  assert.equal(m[0].recipient, '2');
  assert.equal(m[0].campaign, 'spacex'); assert.equal(m[0].content, 'linkedin-message');
  assert.equal(m[0].path, '/global-planning-framework');
  assert.deepEqual(Object.keys(m[0]).sort(), [...LEGACY_KEYS, 'recipient'].sort()); // the only new field
});

test('RECIPIENT: company-level, job-search and medium=outreach payloads are unchanged (no recipient key at all)', () => {
  const urls = [
    `${BASE}/?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach`,
    `${BASE}/?utm_campaign=job-search-2026&utm_source=talon-one&utm_medium=email`,
    `${BASE}/?utm_medium=outreach&utm_campaign=aircall&utm_content=email&utm_source=linkedin`
  ];
  for (const u of urls) assert.deepEqual(Object.keys(first(u)[0]).sort(), LEGACY_KEYS, u);
});

test('RECIPIENT: utm_content only means recipient on utm_campaign=outreach links', () => {
  const js = first(`${BASE}/?utm_campaign=job-search-2026&utm_source=acme&utm_medium=email&utm_content=5`)[0];
  assert.equal('recipient' in js, false);
  const lg = first(`${BASE}/?utm_medium=outreach&utm_campaign=aircall&utm_content=7&utm_source=linkedin`)[0];
  assert.equal('recipient' in lg, false);
  assert.equal(lg.content, '7'); // legacy: utm_content is the channel there, as before
});

test('RECIPIENT: invalid IDs are ignored (alert still fires at company level, nothing leaks)', () => {
  const bad = ['0', '00', '01', '-1', '+1', '1.5', '1e3', 'abc', 'jane-doe', 'Jane%20Doe', '1%202', '1234567890', '%20', ''];
  for (const b of bad) {
    const m = first(`${BASE}/?utm_source=spacex&utm_medium=email&utm_campaign=outreach&utm_content=${b}`);
    assert.equal(m.length, 1, b);
    assert.equal('recipient' in m[0], false, b);
    assert.equal(JSON.stringify(m[0]).toLowerCase().includes('jane'), false, b);
  }
  assert.equal(first(`${BASE}/?utm_source=spacex&utm_medium=email&utm_campaign=outreach&utm_content=999999999`)[0].recipient, '999999999');
});

test('RECIPIENT: carries across pages without UTM tags and into the demo subdomains', () => {
  const v = visitor();
  v.load(`${BASE}/?utm_source=spacex&utm_medium=email&utm_campaign=outreach&utm_content=2`);
  const next = v.load(`${BASE}/ai-innovation`);
  assert.equal(next.messages[0].recipient, '2');
  assert.equal(next.messages[0].visit_number, 1);
  const demo = v.load('https://planning-framework-demo.danielsullivanportfolio.com/', 'planning-framework-demo.danielsullivanportfolio.com');
  assert.equal(demo.messages[0].recipient, '2');
  assert.equal(demo.messages[0].test, false);
});

test('RECIPIENT: different recipients (or company-level) are counted separately, same recipient is not', () => {
  const v = visitor();
  const link = (n) => `${BASE}/?utm_source=spacex&utm_medium=email&utm_campaign=outreach` + (n ? `&utm_content=${n}` : '');
  const a = v.load(link(1)).messages[0];
  v.clock.now += 2 * 60 * 1000;
  const a2 = v.load(link(1)).messages[0];               // same recipient, same visit: no new visit
  assert.equal(a2.visit_id, a.visit_id); assert.equal(a2.visit_number, 1);
  v.clock.now += 2 * 60 * 1000;
  const b = v.load(link(2)).messages[0];                // other recipient: fresh record
  assert.notEqual(b.visit_id, a.visit_id); assert.equal(b.visit_number, 1); assert.equal(b.recipient, '2');
  v.clock.now += 2 * 60 * 1000;
  const c = v.load(link(0)).messages[0];                // company-level link: no recipient
  assert.notEqual(c.visit_id, b.visit_id); assert.equal('recipient' in c, false);
  v.clock.now += 2 * 60 * 1000;
  const d = v.load(link(0)).messages[0];                // same company-level link again: same visit
  assert.equal(d.visit_id, c.visit_id);
  v.clock.now += 45 * 60 * 1000;
  assert.equal(v.load(link(0)).messages[0].visit_number, 2); // return after the gap, as before
});

test('RECIPIENT: a cookie saved before this change (no recipient field) keeps its visit on a company-level link', () => {
  const v = visitor();
  v.jar.ds_outreach = encodeURIComponent(JSON.stringify(
    { campaign: 'talon-one', content: 'email', source: 'job-search-2026', visits: 3, last: v.clock.now - 60_000, visitId: 'old123' }));
  const m = v.load(`${BASE}/?utm_campaign=job-search-2026&utm_source=talon-one&utm_medium=email`).messages[0];
  assert.equal(m.visit_id, 'old123'); assert.equal(m.visit_number, 3);
  assert.equal('recipient' in m, false);
  const same = v.load(`${BASE}/?utm_source=talon-one&utm_medium=email&utm_campaign=outreach`).messages[0]; // new format, same company+channel
  assert.equal(same.visit_id, 'old123');
});

test('RECIPIENT: a tampered cookie cannot inject text into the payload', () => {
  const v = visitor();
  v.jar.ds_outreach = encodeURIComponent(JSON.stringify(
    { campaign: 'acme', content: 'email', source: 'outreach', recipient: 'Jane Doe', visits: 1, last: v.clock.now, visitId: 'x' }));
  const m = v.load(`${BASE}/ai-innovation`).messages[0];
  assert.equal('recipient' in m, false);
});

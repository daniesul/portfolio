// Run with: node --test tests/outreach.test.js
// To check a demo repo's copy of the same code, point OUTREACH_FILE at it, e.g.
//   OUTREACH_FILE=../event-pipeline-estimator/public/outreach.js node --test tests/outreach.test.js
// Runs the real outreach-alert code from assets/site.js in a sandbox with a fake browser
// and checks which links trigger an alert message (nothing is sent anywhere).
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
      window: { matchMedia: () => ({ matches: false }) },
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
  return { load, sent, clock };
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

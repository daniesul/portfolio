// Branded short links: /r/{company}/{medium}[/{page}]
// Redirects to an approved portfolio page with UTM tags added.
//
// EVERYTHING you normally edit is in the two tables below (MEDIUMS and PAGES).
// Visitors never supply a destination: they can only pick a code from these
// tables, so the redirect can never point anywhere that is not listed here.

const SITE = 'https://danielsullivanportfolio.com';

// Fixed for every short link. (Existing job-search-2026 links are separate and untouched.)
export const CAMPAIGN = 'outreach';

// medium code -> utm_medium value
export const MEDIUMS = {
  l: 'linkedin-message',
  e: 'email',
  r: 'resume'
};

// page code -> destination. A value starting with "/" is a page on the main site;
// anything else must be a full URL on an approved host (see ALLOWED_HOSTS).
// A blank page code (/r/acme/l) goes to the homepage.
export const PAGES = {
  // Section pages
  ms: '/marketing-strategy-innovation',
  dr: '/demand-revenue-marketing',
  pm: '/partner-marketing-strategy',
  ai: '/ai-innovation',
  ts: '/trade-shows-conferences',
  ev: '/events-experiences',

  // Case studies and frameworks (requested)
  pf: '/global-planning-framework',
  abm: '/competitive-displacement-abm',
  al: '/ai-event-lead-qualification',
  pa: '/sumo-logic-pipeline-acceleration',
  mm: '/cisco-partner-marketing-maturity',

  // Demos on their own subdomains (requested: pd)
  pd: 'https://planning-framework-demo.danielsullivanportfolio.com/',
  pe: 'https://pipeline.danielsullivanportfolio.com/',

  // Proposed additions: every other public page in sitemap.xml
  de: '/predictable-demand-engine',
  ua: '/cisco-unified-audience-strategy',
  sa: '/sample-partner-maturity-assessment',
  eng: '/partner-engagement-at-scale',
  pg: '/partner-growth-intelligence',
  ta: '/technology-alliance-partner-demand',
  gp: '/global-partner-growth-strategy',
  if: '/partner-innovation-fund',
  pde: '/partner-demand-engines',
  pl: '/partner-led-revenue-engine',
  mp: '/ai-marketing-planning-engine',
  rc: '/ai-recertification-leadership',
  tb: '/technical-data-barriers',
  pt: '/perk-tracker',

  // Proposed: homepage sections (the page opens the section on arrival)
  ap: '/#approach',
  ld: '/#leadership'
};

// The only hosts a destination may use.
export const ALLOWED_HOSTS = new Set([
  'danielsullivanportfolio.com',
  'planning-framework-demo.danielsullivanportfolio.com',
  'pipeline.danielsullivanportfolio.com'
]);

// Company: lowercase letters, digits and hyphens; starts and ends with a letter or digit.
const COMPANY_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

const has = (table, key) => Object.prototype.hasOwnProperty.call(table, key);

// pathAfterR: the part of the URL after "/r/", e.g. "spacex/l" or "spacex/l/pf".
// Returns the redirect URL, or null when anything is invalid (the caller sends a 404).
export function resolveShortLink(pathAfterR) {
  if (typeof pathAfterR !== 'string') return null;
  const parts = pathAfterR.split('/');
  if (parts.length === 3 && parts[2] === '') parts.pop(); // tolerate one trailing slash
  if (parts.length < 2 || parts.length > 3) return null;

  const company = parts[0].toLowerCase();
  const medium = parts[1].toLowerCase();
  const page = parts.length === 3 ? parts[2].toLowerCase() : '';

  if (!COMPANY_RE.test(company)) return null;
  if (!has(MEDIUMS, medium)) return null;
  let target;
  if (page === '') target = '/';
  else if (has(PAGES, page)) target = PAGES[page];
  else return null;

  const url = new URL(target.startsWith('/') ? SITE + target : target);
  if (!ALLOWED_HOSTS.has(url.hostname) || url.protocol !== 'https:') return null; // defence in depth

  // Query goes before any #fragment, which URL handles for us.
  url.searchParams.set('utm_source', company);
  url.searchParams.set('utm_medium', MEDIUMS[medium]);
  url.searchParams.set('utm_campaign', CAMPAIGN);
  return url.toString();
}

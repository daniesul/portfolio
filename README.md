# danielsullivanportfolio.com

Daniel Sullivan's marketing portfolio. Plain HTML and CSS with no build step. Vercel deploys every push to `main`.

## Pages

| URL | File | What it is |
|---|---|---|
| `/` | `index.html` | Homepage: hero, My approach, How I lead, What I build, Contact |
| `/trade-shows-conferences` | `trade-shows-conferences.html` | Section: Trade Shows & Conferences (cards with a slide-in drawer for each case study) |
| `/partner-marketing-strategy` | `partner-marketing-strategy.html` | Section index: Partner Marketing Strategy |
| `/cisco-partner-marketing-maturity` | `cisco-partner-marketing-maturity.html` | Case study: Cisco Partner Marketing Maturity Model |
| `/sample-partner-maturity-assessment` | `sample-partner-maturity-assessment.html` | Supporting page: fictional Northstar assessment |
| `/marketing-strategy-innovation` | `marketing-strategy-innovation.html` | Section index: Marketing Strategy & Innovation (now also lists the Cisco audience strategy case study) |
| `/events-experiences` | `events-experiences.html` | Section index: Events & Experiences (Sumo Slam Jam, Global Sales Kickoff, Threat Hunting Workshops; detail pages to come) |
| `/demand-revenue-marketing` | `demand-revenue-marketing.html` | Section index: Demand & Revenue Marketing, with the "My approach: Account-Based Marketing" section (intro, six principles, 1:1 / 1:Few / 1:Many models, closing statement), collapsed behind a full-width "Explore the framework" bar (`.disc-bar`, same `data-disclosure` JS as the homepage) (`/demand-revenue-marketing#abm` opens it). Two content areas: **Perspectives & Approaches** (ABM) and **Case Studies & Initiatives** (gallery generated from `data/case-studies.json`, see "Adding a case study to Demand & Revenue Marketing") |
| `/sumo-logic-pipeline-acceleration` | `sumo-logic-pipeline-acceleration.html` | Case study: Turning Stalled Pipeline Into Revenue Opportunity (Sumo Logic; hero metrics, pipeline progression, Salesforce + intent diagram, four activation plays, results with attribution notes) |
| `/partner-led-revenue-engine` | `partner-led-revenue-engine.html` | Case study: Building a Partner-Led Revenue Engine From the Ground Up (Sumo Logic). One canonical page with two cards: Partner Marketing Strategy (hand-written `.card`, leadership/30-day framing) and Demand & Revenue Marketing (entry `partner-trial-demand` in `data/case-studies.json`, conversion framing). A small inline script points the breadcrumb and back button at whichever section the visitor came from (default: Partner Marketing Strategy). Scroll reveal on the journey only |
| `/partner-growth-intelligence` | `partner-growth-intelligence.html` | Case study: Turning Partner Data into Growth Intelligence (Cisco). Card on `/partner-marketing-strategy`. Diagrams are conceptual; do not add metrics or Cisco artifacts |
| `/partner-engagement-at-scale` | `partner-engagement-at-scale.html` | Case study: Transforming Partner Engagement at Scale (Cisco). Card on `/partner-marketing-strategy`. Diagrams are conceptual; do not add metrics or Cisco artifacts |
| `/technology-alliance-partner-demand` | `technology-alliance-partner-demand.html` | Case study: Turning a Strategic Technology Alliance into Partner-Led Demand (Cisco + Microsoft; no pipeline or revenue figures). Card on `/partner-marketing-strategy`. Diagrams are conceptual; do not add metrics or Cisco artifacts |
| `/partner-demand-engines` | `partner-demand-engines.html` | Case study: Building and Scaling Partner Demand Engines (Cisco; Synergy and Radius). Card on `/partner-marketing-strategy`. Annual partner-generated pipeline: Synergy ~$250M, Radius ~$500M; pipeline, not bookings or revenue; combined headline of $750M+ pipeline generated annually (approved by Daniel, 30 Nov 2026) on the page hero and card; Radius used existing Cisco-provided distributor funds (never describe as co-investment); diagrams are conceptual |
| `/global-partner-growth-strategy` | `global-partner-growth-strategy.html` | Case study: Building a Global Partner-Led Growth Strategy (Sumo Logic). Card 01 on `/partner-marketing-strategy`. Maturity progression is conceptual; no revenue or pipeline results |
| `/partner-innovation-fund` | `partner-innovation-fund.html` | Case study: From Historical Funding to Outcome-Based Partner Investment (Cisco). Card on `/partner-marketing-strategy`. $30M+ is the whole portfolio, not the fund; 20–30:1 is a target, not realized ROI; never publish the fund's size or share |
| `/competitive-displacement-abm` | `competitive-displacement-abm.html` | Case study: Winning Competitive Accounts Through Precision ABM (Sumo Logic; May 2024 SIEM events, four intelligence inputs → 120 accounts, three ABM tiers 10/25/85, four activation pillars, results journey; no dollar figures). Card is entry `competitive-displacement-abm` in `data/case-studies.json` |
| `/ai-innovation` | `ai-innovation.html` | Section index: AI & Innovation ("Projects & experiments"; cards: the event lead qualification, building recertification, planning engine and technical barriers case studies, plus Perk Tracker tagged "Personal AI project" (future personal projects reuse that tag); the "coming soon" state returns only if `.cases` is emptied) |
| `/ai-recertification-leadership` | `ai-recertification-leadership.html` | Case study: Navigating a Complex Building Recertification with AI (volunteer condominium leadership; three hero fact cards, challenge, three native `<details>` accordions with AI-applied examples and slide thumbnails that open in a `<dialog>` viewer, takeaway). Slides are real screenshots in `assets/recert-*.webp`: slide 10 has contractor names and bid amounts blurred and slide 16 has dollar amounts blurred (baked into the pixels); slides 4 and 15 are unblurred. The page says only "condominium association", never the association's name. No outcomes beyond the figures in the Nov 2025 presentation |
| `/perk-tracker` | `perk-tracker.html` | Personal AI project: Perk Tracker (lightweight, ~2-minute page: hero with three highlight tiles, dashboard screenshot, inspiration, build with a three-screenshot gallery, starter-kit cover, takeaway). Screenshots open in a `<dialog>` viewer. Images are real captures in `assets/perk-tracker-*.webp`: personal dollar amounts on the dashboard and "Use before it resets" captures are blurred (baked into the pixels). Never publish the full starter kit or its setup prompts; no savings claims beyond the three highlights |
| `/cisco-unified-audience-strategy` | `cisco-unified-audience-strategy.html` | Case study: Cisco unified audience strategy (before/after, three persona cards, playbook capabilities, strategy-to-activation diagram, qualitative impact, restricted playbook gallery with placeholder covers and a mailto access request; no Cisco files are in the repo) |
| `/ai-event-lead-qualification` | `ai-event-lead-qualification.html` | Case study: Transforming Event Lead Qualification with AI (illustrative Before / After demo with a German → English toggle, six-step workflow, estimated-vs-reported results, Automate → Augment → Elevate). Inline script for the demo animation; everything shows its final state without JS or with reduced motion |
| `/technical-data-barriers` | `technical-data-barriers.html` | Case study: Breaking Down Technical Barriers with AI (before/with-Claude contrast panels, four capability cards, flow from business need to personalized intelligence with a mock Sales view labeled Illustrative Concept and fictional data, Behind the Build technology labels and workflow, three qualitative outcomes). No screenshots, metrics or deployed-system claims; the Illustrative Concept label must stay. Small inline script for the scroll-in animation; final state shows without JS or with reduced motion |
| `/docebo` | `docebo.html` | Standalone application page for Docebo. `noindex`; deliberately not in the navigation, `sitemap.xml` or any internal link |
| `/global-planning-framework` | `global-planning-framework.html` | Case study: Global Field & Partner Marketing Planning Framework |
| `/predictable-demand-engine` | `predictable-demand-engine.html` | Leadership framework: Building a Predictable Demand Engine (measurement scorecard, diagnostics, illustrative demand-forecast calculator with an inline script, operating cadence) |

Shared files: `assets/site.js` (footer year, case-study drawers, collapsible sections, mobile menu, Google Analytics click events, outreach alerts) and `assets/` (images).

Outreach alerts: visitors who arrive on one of Daniel's outreach links (`utm_campaign` starting `job-search` or equal to `outreach`, where `utm_source` is the company and `utm_medium` the channel, whatever it is; or `utm_medium=outreach`). On `utm_campaign=outreach` links an optional numeric `utm_content` is the recipient ID (positive integer only, never a name); it is added to the alert message as `recipient` and counted as its own visitor record, and Daniel's private Google Sheet maps it to a person send short messages (campaign tags, page path, event name, random visit id, device type) to a Google Apps Script web app that logs them in Daniel's Google Sheet and emails him. Nothing is sent for other visitors. The account and channel are kept in one first-party cookie (`ds_outreach`, 90 days) shared with the demo subdomains, which run the same code in their `public/outreach.js`; keep the copies in step. `node --test tests/outreach.test.js` checks the legacy and new link formats (set `OUTREACH_FILE` to test a demo's copy). Preview deployments send messages marked as tests. The endpoint URL is `ENDPOINT` near the outreach block in `site.js`; if the Apps Script is redeployed as a new deployment, update it there.
`vercel.json` turns on clean URLs, so `/partner-marketing-strategy` serves `partner-marketing-strategy.html`.

## Adding a case study to Demand & Revenue Marketing

The gallery on `/demand-revenue-marketing` is rendered from `data/case-studies.json` into static HTML (so it stays crawlable and there is still no build step for deploys).

1. Build the detail page by copying `sumo-logic-pipeline-acceleration.html` (change canonical, `og:*`, title and description) and add it to `sitemap.xml`.
2. Add an entry to `data/case-studies.json`: `id`, `company`, `category`, `title`, `description`, `href`, optional `cta`, and an optional `result`: `{ "value": "40", "label": "…" }` for a metric or `{ "text": "…" }` for a qualitative outcome (leave `result` out if there is none).
3. Run `node scripts/render-case-studies.mjs` and commit the updated page. Only published studies get a card; there are no placeholder cards.

New approaches go in the "Perspectives & Approaches" area (`#perspectives`), after the ABM section, using the same `.abm` heading and rule pattern.

## Outreach engagement measurement (Phase 3)

After the page view, the outreach tracker (`assets/site.js`) also sends `engagement` messages for the same visit: cumulative measures for the current page load, so the Apps Script can tell a person reading from a link scanner. The Apps Script records and classifies them (Phase 2) but they never send an email by themselves, and the action-based notifications are unchanged. Only visitors who arrived on an outreach link are measured.

| Field | Meaning |
| --- | --- |
| `page_id`, `seq` | Random id for this page load; `seq` goes up with every message that carries a change. Duplicates are never sent. |
| `active_s` | Seconds the page was visible and the window focused. Hidden tabs, blurred windows, frozen or sleeping pages add nothing (gaps over 3 s are clipped). |
| `engaged_s` | The part of `active_s` within 10 s of a trusted input. Never more than `active_s`. |
| `trusted` | Count of trusted (`isTrusted`) pointer, touch, keyboard, wheel and assistive-technology click inputs, at most one per 250 ms (wheel: one per second), capped at 1000. Script-dispatched events are not trusted and never count. |
| `scroll` | Furthest scroll position reached, 0-100, as the share of the scrollable distance travelled. Counts only while trusted input is in progress or ended under 3 s ago, so a script calling `scrollTo()` does not count. |
| `auto` | Only when found: `webdriver`, `headless`, `bot_ua` or `other`. The user agent is tested in the browser and never sent. |

Messages go out at 5, 15, 30 and 60 active seconds, then every minute, and when the tab is hidden or the page is left (`sendBeacon`), at most 40 per page load. Nothing is collected about what was typed or where the pointer was.

**Rollback switch.** In `makeOutreach`, set `ENGAGEMENT_ON = false` (in `assets/site.js` of the portfolio and in `public/outreach.js` of both demos) to stop all engagement measurement and send exactly what was sent before Phase 3. A page can also set `window.DS_ENGAGEMENT_OFF = true` before the script loads. Measurement is also skipped, with no listeners attached, when the visitor has opted out of outreach tracking or engagement measurement, or the browser sends Global Privacy Control or Do Not Track.

**Privacy choices (notice-and-opt-out).** A script in the page head, `privacy-gate.js`, decides which of GA4, Microsoft Clarity, outreach tracking and engagement measurement may run. All four are on by default and there is no banner or prompt; the footer link "Privacy & Tracking Choices" opens `/privacy`, where a visitor can turn each off. Global Privacy Control and Do Not Track turn all four off automatically. The choice is kept for 12 months in the `ds_privacy` cookie, set by `/api/privacy` on the portfolio and shared with both demo sites. On `utm_campaign=outreach` links the recipient number is removed from the address bar before GA4 and Clarity load and is passed only to the outreach tracker. See `docs/privacy-and-tracking.md` in the portfolio repository for details and the remaining compliance risks. Configured retention: GA4 event and user data 2 months; Clarity strict masking with `utm_content` masked, 30 days for regular recordings, up to 9 months for selected recordings and 9 months for heatmaps. The 12-month limit on the outreach Google Sheet is a proposal only and is not enforced; the privacy notice says so.

**Tests.** ``npm test` (runs the short-link, outreach, engagement, privacy-gate and privacy-site tests; set `OUTREACH_FILE` to point `tests/outreach.test.js` or `tests/engagement.test.mjs` at a demo copy)`. The suite includes a sync test: it fingerprints `makeOutreach` and fails when the three copies (portfolio `assets/site.js`, planning demo and estimator `public/outreach.js`) differ. If you change one on purpose, change all three and update `SYNC_FINGERPRINT` in all three tests.

## Short links (`/r/{company}/{medium}/{page}/p{recipient}`)

Branded outreach links that redirect (temporary 307) to an approved page with UTM tags, so Google Analytics sees ordinary UTM traffic. `/r/spacex/l` goes to `/?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach`; `/r/spacex/e/pf` goes to `/global-planning-framework` with `utm_medium=email`.

- **Recipients (optional):** a final `p{N}` segment (positive integer, no leading zeros, up to 9 digits) adds `utm_content=N`, e.g. `/r/spacex/l/pf/p2` goes to `/global-planning-framework?utm_source=spacex&utm_medium=linkedin-message&utm_campaign=outreach&utm_content=2`, and `/r/spacex/l/p1` is recipient 1 on the homepage. The number is unique within a company and mapped to a person only in Daniel's private Google Sheet; names never appear in URLs, site code, GA or this repo. No `p{N}` means no `utm_content`. Page codes must never look like `p{N}` (a test checks).
- **Where:** `vercel.json` rewrites `/r/*` to `api/r.js`; all codes live in `api/_lib/short-links.js` (`MEDIUMS` and `PAGES` tables). To add a page, add one line to `PAGES` (and a row to the Google Sheets UTM creator). New company names need nothing: any lowercase letters, digits and hyphens (max 40) work.
- **Safety:** visitors only choose codes from the tables, never a URL; destinations must be on `ALLOWED_HOSTS` (the main site and the two demo subdomains). Anything invalid returns 404, non-GET/HEAD returns 405. Responses are `no-store` and `noindex` (no `robots.txt` change). The query string on a short link is ignored.
- **Unrelated to the older `job-search-2026` links**, which are unchanged. Outreach alerts in `assets/site.js` do not recognise `utm_campaign=outreach` (see the Outreach alerts note above).
- **Tests:** `npm test` (built-in Node test runner, no dependencies). It also checks that every `PAGES` destination exists in the repo and that every page in `sitemap.xml` has a code.

## Design system

Every page uses the same tokens, defined at the top of its `<style>` block:

- Colors: ground `#F4F3EF`, paper `#FFFFFF`, ink `#111111`, body `#2B2B2B`, muted `#565656`, line `#D6D3CB`
- Type: Inter Tight (display, 600–700), Inter (body), IBM Plex Mono (small uppercase labels)
- Components: `.btn` / `.btn--ghost`, `.card`, `.tag`, `.sec-head`, the `.cats` section switcher, and `.crumbs` breadcrumbs

- **Card grids:** within a section page, every `.cases` card matches the height of all the others on that page (`align-items:stretch` plus `grid-auto-rows:1fr`, description grows, button pinned to the bottom). Different pages can use different sizes. Keep the equal-height rule block (`/* Equal-height cards … */`) on any new section page.

Keep new pages consistent with these. Each page carries its own copy of the CSS, so if you change a token, change it on every page.

## Common edits

- **Add a section to the homepage:** in `index.html`, copy one `<li class="cat">…</li>` in the "What I build" list, update the number, title, description, featured example and link. Then add the section to the `.cats` switcher on each section page.
- **Add a case study to Trade Shows & Conferences:** copy one `<article class="card">…</article>` and its matching `<dialog id="dlg-…">…</dialog>`. Give both the same new id: the button uses `data-dialog="dlg-<id>"`.
- **Add a case study to Partner Marketing Strategy or Marketing Strategy & Innovation:** add a card on the section index page and create a new case-study page by copying an existing one (for example `global-planning-framework.html`).
- **External links** (live demos) use `target="_blank" rel="noopener"` plus a visually hidden "(opens in a new tab)" label.
- **Adding a new page:** in its `<head>`, update the block after the meta description: `rel="canonical"` and `og:url` must be `https://danielsullivanportfolio.com/<page-name>` (no `.html`, no `www`), and `og:title` / `og:description` should match the page's `<title>` and meta description. Then add the URL to `sitemap.xml`.

## Collapsible sections (progressive disclosure)

How I lead on the homepage collapses to its headline, tagline and intro paragraph; a click or tap anywhere on the header opens the whole section. To reuse it on another section (e.g. My approach):

1. Add `data-disclosure` to the `<section>` and `data-disclosure-head` to its `.sec-head`.
2. Copy the `<button class="disc-btn" … data-disclosure-toggle>` ("Expand +" / "Collapse −") from How I lead into the header; change its `aria-controls` and the hidden label text.
3. Wrap whatever should be hidden in `<div class="disc-panel" id="…" data-disclosure-panel><div class="disc-inner">…</div></div>` (class `disc-body` for the content below the header). List every panel id in `aria-controls`.

The content stays in the HTML (readable by search engines), stays open if JavaScript fails, and `assets/site.js` handles the toggle.

## Search and link previews

- `robots.txt` allows all crawlers and points to `sitemap.xml`.
- `danielsullivanportfolio.com` (no www) is the primary domain. `www` redirects to it in Vercel, so canonical URLs always use the bare domain.
- Link previews (LinkedIn, Slack, email) use `assets/daniel-sullivan-portrait.jpg`.

## Content-type labels

Cards have no content-type line: the "Case study NN" / "Planning framework NN" label above the title already says what a card is, so the extra "Case Studies & Execution" and "Frameworks & Systems" lines were removed (Nov 2026). The only remaining `<p class="ctype">…</p>` is the "Perspectives & Approaches" line under the ABM heading on `/demand-revenue-marketing`. The `.ctype` rule still lives in each page's `<style>` block. There is no filtering and no extra navigation.

## Protected playbooks (Cisco case study)

The three playbook PDFs live ONLY in a **private Vercel Blob store**, never in this repo or a public folder. The site is otherwise static; two small Vercel Functions guard access:

| Route | File | What it does |
|---|---|---|
| `GET/POST /api/playbook-login` | `api/playbook-login.js` | `POST {password}` checks the password on the server and sets a signed, HttpOnly, Secure, SameSite=Strict session cookie (2 hours). `GET` reports whether the visitor has a valid session. Failed attempts are delayed ~1s. |
| `GET /api/playbook?name=…` | `api/playbook.js` | With a valid cookie, streams the PDF from the private store. `name` must be `decision-maker`, `recommender` or `practitioner` (allowlist in `api/_lib/session.js`); visitors never supply a file path. |

- **Secrets (Vercel → Settings → Environment Variables, Production + Preview, sensitive):** `PLAYBOOK_PASSWORD`, `PLAYBOOK_SESSION_SECRET` (random, e.g. `openssl rand -hex 32`). Never commit them. If either is missing the viewer reports "not available" and no PDF is served.
- **Blob store:** private, connected to this project. Files: `playbook-decision-maker.pdf`, `playbook-recommender.pdf`, `playbook-practitioner.pdf`.
- **Change the password:** edit `PLAYBOOK_PASSWORD`, redeploy. **Log everyone out:** change `PLAYBOOK_SESSION_SECRET`, redeploy. **Remove a playbook:** delete it from the Blob store.
- **Dependencies:** `package.json` only exists for `@vercel/blob` (used by `api/playbook.js`). There is still no build step for the pages.
- Anyone with the password can save the PDF; the password controls who gets in, not what they do next.

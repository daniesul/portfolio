# Privacy and tracking: notice-and-opt-out (Phase 3)

Status: proposal on a draft pull request. Not merged, not deployed. Not legal advice.

## How it works

- No banner, pop-up, modal or prompt. Every page has a "Privacy & Tracking Choices" link in the footer that opens `/privacy`.
- Four services are on by default: GA4, Microsoft Clarity, outreach tracking and engagement measurement. Visitors can turn any of them off, or all of them, on `/privacy`. Turning outreach tracking off also turns engagement measurement off, because engagement is part of outreach tracking.
- A script in the page head (`privacy-gate.js`, identical in all three repos) decides, before anything else loads, which services may run. GA4, Clarity, the outreach tracker and the engagement measurement all ask it.
- Global Privacy Control (`navigator.globalPrivacyControl === true`) and Do Not Track (`doNotTrack`, `msDoNotTrack`, `window.doNotTrack` equal to `"1"`) turn all four services off automatically. A saved "allow all" cannot override them.
- The choice is stored in one cookie, `ds_privacy` (value `v1`, plus `-ga`, `-clarity`, `-outreach`, `-engagement` for each service that is off). It lasts 12 months and is shared by the portfolio and the two demo sites through `Domain=danielsullivanportfolio.com`. It is set by the `/api/privacy` function in an HTTP header, so Safari does not cut it to 7 days as it does for cookies written by script.
- No geographic detection and no region-specific interface.

## Recipient identifiers

- On `utm_campaign=outreach` links the gate removes `utm_content` (the recipient number) from the address bar with `history.replaceState` before GA4 or Clarity load. All other parameters (`utm_source` company, `utm_medium`, `utm_campaign`) and the hash are kept as they were, so company, medium and campaign attribution is unchanged.
- The number is handed once, in memory, to the outreach tracker, which sends it to the private Apps Script. It is not written to a cookie by the gate and never reaches GA4 or Clarity.
- Employee names are not in any link or in any request to GA4 or Clarity. The tracker sends the recipient number, not a name.
- Old-style links (`job-search*`, `utm_medium=outreach`) are untouched.
- Your own web host's request logs still see the original address on the first request. That is first-party.

## Switching off while a page is open

If a visitor opts out in another tab, the outreach tracker and engagement measurement in already-open tabs stop at their next send. GA4 and Clarity, once running in an open tab, stop at the next page load. Cookies of services that are off are cleared (host-only and domain variants). Cookies set by Google's and Microsoft's own domains cannot be cleared by site script.

## Retention

| Data | Period | State |
|---|---|---|
| Outreach rows in the private tracking Sheet (page views, actions, engagement messages, recipient number) | 12 months from the event is the **proposal** | **Not enforced.** No purge exists, no record has been deleted, and the notice says so. A purge would be a separate, approved change (a time-based Apps Script trigger). |
| GA4 event data and user data | 2 months, "Reset on new user activity" off | Configured by Daniel in GA4 admin (reported 2026-12-09, not independently verified). Standard aggregated reports are not covered by this setting. |
| Microsoft Clarity | 30 days regular recordings; up to 9 months for selected or favorited recordings; 9 months heatmaps and click data | Microsoft's standard periods, as reported by Daniel. |
| Clarity masking | Strict mode; query parameter `utm_content` masked | Configured by Daniel in Clarity (reported, not independently verified). Strict masking is defence in depth only: the recipient number is already removed from the URL before Clarity loads. |
| `ds_privacy` cookie | 12 months | Implemented |
| `ds_outreach` cookie | 90 days | Existing |

The `/privacy` notice states exactly these figures. If a vendor setting changes, update the notice and `tests/privacy-site.test.mjs` together.

## Opt-out limits (as stated in the notice)

- Already-open tabs: outreach and engagement stop at the next send; GA4 and Clarity stop at the next page load.
- Opting out stops new collection and does not delete what was collected.
- The choice is a cookie: clearing cookies or switching browser or device returns the default (on), unless GPC or DNT is sent.
- Host server logs record the first request including any recipient number in the address.
- Cookies on Google's and Microsoft's own domains can only be removed by the visitor.
- Data collected before this change may contain recipient numbers.

## Remaining compliance risks of this model

1. **Not an opt-in model.** Notice-and-opt-out is the common US approach for a low-traffic professional site, but it is not legal advice. Several US state laws and the CIPA wiretap theories used against session-replay tools (Clarity) are the main exposure. Have counsel read the `/privacy` text before publishing.
2. **EU, UK and Swiss visitors** get tracking on by default, because you chose no geographic detection. Under GDPR and ePrivacy that is not valid consent. The risk is small at this traffic level but real if you send links to people in those regions.
3. **Privacy notice is new.** There was none before. It now states the GA4 and Clarity settings you configured and says plainly that the Sheet purge is not enforced. If the Sheet purge is built later, update the notice at the same time. Counsel should still read it.
4. **Historical data.** Past GA4 and Clarity data may already contain recipient numbers from earlier URLs. This change prevents new ones; it does not scrub old ones.
5. **Recipient numbers are small and sequential,** so they are not anonymous inside your own Sheet. They are personal data tied to a named person there.
6. **GPC and DNT visitors disappear** from outreach alerts. That is intended, and it means some real recruiter visits will not be seen.
7. **Safari and blockers.** The server-set cookie avoids Safari's 7-day cap on script cookies. A visitor who blocks all cookies simply sees the defaults on each visit, with GA4, Clarity and outreach tracking running for that page view unless they use GPC or DNT.
8. **Hidden-tab behaviour** in engagement measurement was tested by simulation, not in a real backgrounded browser.
9. **The client cannot prove a human is present.** Engagement is a signal for classification, not proof.
10. **Engagement messages start when this is merged,** so the privacy gate must ship with it, never separately.
11. **Demo hosting.** Both demos contain `vercel.json` and `netlify.toml`. The cookie function lives in the portfolio only, so the demos only read the cookie. Confirm which host serves them.

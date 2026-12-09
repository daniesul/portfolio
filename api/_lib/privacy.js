// The services a visitor can switch off (see assets/privacy-gate.js).
export const SERVICES = ['ga', 'clarity', 'outreach', 'engagement'];

// allowed: the services the visitor leaves on. Returns the cookie value, "v1" plus "-service" for each
// service that is off. Engagement measurement is part of the outreach tracker, so it is off with it.
export function buildCookieValue(allowed) {
  const on = new Set((allowed || []).filter((s) => SERVICES.includes(s)));
  if (!on.has('outreach')) on.delete('engagement');
  return 'v1' + SERVICES.filter((s) => !on.has(s)).map((s) => '-' + s).join('');
}

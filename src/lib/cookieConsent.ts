/** v2: the choice now also covers marketing cookies (Meta, Google Ads), so ask again. */
export const COOKIE_CONSENT_KEY = "homehub-cookie-consent-v2";
const LEGACY_CONSENT_KEY = "homehub-cookie-consent";
export const COOKIE_CONSENT_EVENT = "homehub:cookie-consent";

export type CookieConsent = "all" | "essential";

export function readCookieConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (value === "all" || value === "essential") return value;
    // An earlier "necessary only" still holds; an earlier "accept all" covered analytics only.
    if (window.localStorage.getItem(LEGACY_CONSENT_KEY) === "essential") return "essential";
  } catch {
    // private mode / blocked storage
  }
  return null;
}

export function writeCookieConsent(value: CookieConsent) {
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, value);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
  document.body.classList.toggle("cookie-banner-open", false);
}

export function analyticsAllowed(consent: CookieConsent | null): boolean {
  return consent === "all";
}

export const COOKIE_SETTINGS_EVENT = "homehub:cookie-settings";

/** Reopens the banner. The current choice stays in force until a new one is made. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
}

export function isTrackingCookie(name: string): boolean {
  return /^(_ga|_gid|_gat|_gcl|_fbp|_fbc)/.test(name);
}

/** After a withdrawn consent: drop tracking cookies and reload, so loaded tags stop. */
export function stopTracking() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (!isTrackingCookie(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
  window.location.reload();
}

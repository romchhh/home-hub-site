import { trackMetaLead } from "@/lib/metaPixel";
import { analyticsAllowed, readCookieConsent } from "@/lib/cookieConsent";

/** Google Tag Manager container. */
export const GTM_ID = "GTM-M3WMD66Z";
/** Google Ads conversion account. */
export const AW_ID = "AW-18539496369";
/** Event snippet: “Надсилання форми для лідів (2)”. */
export const AW_CONVERSION_SEND_TO = "AW-18539496369/PqU3CLyxkrodELGHqYhF";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function ensureGtag() {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  }
}

export function gtag(...args: unknown[]) {
  ensureGtag();
  window.gtag?.(...args);
}

export function pushDataLayer(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/** Normalize phone to E.164 for Enhanced Conversions (Sweden-friendly). */
export function toE164Phone(phone: string): string | undefined {
  const trimmed = phone.trim();
  if (!trimmed) return undefined;
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return undefined;
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("46")) return `+${digits}`;
  if (digits.startsWith("0")) return `+46${digits.slice(1)}`;
  return `+46${digits}`;
}

/** Config Google Ads after analytics consent (GTM loads separately). */
export function configureGoogleTags() {
  ensureGtag();
  gtag("js", new Date());
  gtag("config", AW_ID, { allow_enhanced_conversions: true });
}

/** A click on a phone or WhatsApp link, sent to GA4 only with consent. */
export function trackContactClick(method: "phone" | "whatsapp", model?: string) {
  if (typeof window === "undefined" || !analyticsAllowed(readCookieConsent())) return;
  gtag("event", "contact_click", { method, ...(model ? { model } : {}) });
}

/** Fire after a successful contact / lead form submit. */
export function trackLeadFormSubmit(details?: {
  model?: string;
  source?: string;
  intent?: string;
  email?: string;
  phone?: string;
}) {
  if (!analyticsAllowed(readCookieConsent())) return;

  trackMetaLead();

  const email = details?.email?.trim().toLowerCase();
  const phone_number = details?.phone ? toE164Phone(details.phone) : undefined;

  if (email || phone_number) {
    gtag("set", "user_data", {
      ...(email ? { email } : {}),
      ...(phone_number ? { phone_number } : {}),
    });
  }

  // Google Ads conversion snippet (lead form).
  gtag("event", "conversion", {
    send_to: AW_CONVERSION_SEND_TO,
    value: 1.0,
    currency: "SEK",
  });

  // GA4 lead event — send only to our GA4 stream so Google Ads conversion is not duplicated.
  gtag("event", "generate_lead", {
    send_to: "G-XP1QS4TGBR",
    form_name: "contact_request",
    ...(details?.model ? { model: details.model } : {}),
    ...(details?.source ? { form_source: details.source } : {}),
    ...(details?.intent ? { form_intent: details.intent } : {}),
  });
}

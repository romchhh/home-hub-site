import { analyticsAllowed, readCookieConsent } from "@/lib/cookieConsent";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

type MetaItem = { slug: string; quantity: number };

/** Sends nothing without consent. Never pass names, phone numbers or emails here. */
function track(event: string, params?: Record<string, unknown>, eventID?: string) {
  if (typeof window === "undefined" || !window.fbq) return;
  if (!analyticsAllowed(readCookieConsent())) return;
  window.fbq("track", event, params ?? {}, ...(eventID ? [{ eventID }] : []));
}

/** IDs match g:id in the product feed. */
function productParams(items: MetaItem[], value: number) {
  return {
    content_type: "product",
    content_ids: items.map((item) => item.slug),
    contents: items.map((item) => ({ id: item.slug, quantity: item.quantity })),
    value,
    currency: "SEK",
  };
}

export function trackMetaLead() {
  track("Lead");
}

export function trackMetaContact(method: "phone" | "whatsapp") {
  track("Contact", { method });
}

export function trackMetaAddToCart(slug: string, priceSek: number) {
  track("AddToCart", productParams([{ slug, quantity: 1 }], priceSek));
}

export function trackMetaPurchase(items: MetaItem[], totalSek: number, orderNumber: string) {
  track("Purchase", productParams(items, totalSek), orderNumber);
}

/** Which contact channel a link opens, if any. */
export function contactMethodFromHref(href: string): "phone" | "whatsapp" | null {
  if (/^tel:/i.test(href)) return "phone";
  if (/^whatsapp:|^https?:\/\/(wa\.me|([a-z]+\.)?whatsapp\.com)(\/|$|\?)/i.test(href)) return "whatsapp";
  return null;
}

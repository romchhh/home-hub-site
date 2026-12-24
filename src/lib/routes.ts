import type { Locale } from "@/lib/i18n";
import { landingByPath } from "@/lib/landingPages";

export type CommerceRouteKey =
  | "cart"
  | "checkout"
  | "terms"
  | "shipping"
  | "returns"
  | "privacy"
  | "cookies"
  | "orderConfirmation";

const ROUTE_PATHS: Record<CommerceRouteKey, Record<Locale, string>> = {
  cart: { sv: "/varukorg", en: "/cart" },
  checkout: { sv: "/kassa", en: "/checkout" },
  terms: { sv: "/kopvillkor", en: "/terms" },
  shipping: { sv: "/leveransvillkor", en: "/shipping" },
  returns: { sv: "/retur-och-angerratt", en: "/returns" },
  privacy: { sv: "/integritetspolicy", en: "/integritetspolicy" },
  cookies: { sv: "/cookies", en: "/cookies" },
  orderConfirmation: { sv: "/orderbekraftelse", en: "/order-confirmation" },
};

const PATH_TO_KEY: Record<string, CommerceRouteKey> = {
  "/varukorg": "cart",
  "/cart": "cart",
  "/kassa": "checkout",
  "/checkout": "checkout",
  "/kopvillkor": "terms",
  "/terms": "terms",
  "/leverans": "shipping",
  "/leveransvillkor": "shipping",
  "/shipping": "shipping",
  "/retur": "returns",
  "/retur-och-angerratt": "returns",
  "/returns": "returns",
  "/integritetspolicy": "privacy",
  "/cookies": "cookies",
};

export function commercePath(
  locale: Locale,
  key: CommerceRouteKey,
  suffix = "",
): string {
  return `${ROUTE_PATHS[key][locale]}${suffix}`;
}

export function orderConfirmationPath(locale: Locale, orderNumber: string): string {
  return commercePath(locale, "orderConfirmation", `/${encodeURIComponent(orderNumber)}`);
}

/** Map a locale-less path to the canonical path for the target locale. */
export function localizeAppPath(locale: Locale, path: string): string {
  const normalized = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  if (!normalized) return "";

  const orderMatch = normalized.match(
    /^\/(orderbekraftelse|order-confirmation)\/([^/]+)\/?$/,
  );
  if (orderMatch) {
    return orderConfirmationPath(locale, decodeURIComponent(orderMatch[2]));
  }

  const landing = landingByPath(normalized.replace(/\/$/, ""));
  if (landing) return landing.paths[locale];

  const key = PATH_TO_KEY[normalized.replace(/\/$/, "") || "/"];
  if (key) return commercePath(locale, key);
  return normalized;
}

export function switchLocaleHref(pathname: string, target: Locale): string {
  const rest = pathname.replace(/^\/(sv|en)/, "") || "/";
  if (rest === "/") return `/${target}`;
  const localized = localizeAppPath(target, rest);
  return `/${target}${localized}`;
}

export function canonicalLegalPath(
  locale: Locale,
  key: "terms" | "shipping" | "returns" | "privacy" | "cookies",
): string {
  return commercePath(locale, key);
}

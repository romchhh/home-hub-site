export const ATTRIBUTION_STORAGE_KEY = "hh-attribution";

export type InquiryAttribution = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  gclid: string;
  page_url: string;
};

export const emptyAttribution = (): InquiryAttribution => ({
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_term: "",
  utm_content: "",
  gclid: "",
  page_url: "",
});

function readParam(params: URLSearchParams, key: string): string {
  return (params.get(key) || "").trim().slice(0, 300);
}

export function attributionFromSearch(
  search: string,
  pageUrl: string,
): InquiryAttribution {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return {
    utm_source: readParam(params, "utm_source"),
    utm_medium: readParam(params, "utm_medium"),
    utm_campaign: readParam(params, "utm_campaign"),
    utm_term: readParam(params, "utm_term"),
    utm_content: readParam(params, "utm_content"),
    gclid: readParam(params, "gclid"),
    page_url: pageUrl.slice(0, 1000),
  };
}

export function mergeAttribution(
  stored: Partial<InquiryAttribution> | null | undefined,
  incoming: InquiryAttribution,
): InquiryAttribution {
  const base = { ...emptyAttribution(), ...(stored || {}) };
  return {
    utm_source: incoming.utm_source || base.utm_source,
    utm_medium: incoming.utm_medium || base.utm_medium,
    utm_campaign: incoming.utm_campaign || base.utm_campaign,
    utm_term: incoming.utm_term || base.utm_term,
    utm_content: incoming.utm_content || base.utm_content,
    gclid: incoming.gclid || base.gclid,
    page_url: incoming.page_url || base.page_url,
  };
}

export function readStoredAttribution(): InquiryAttribution {
  if (typeof window === "undefined") return emptyAttribution();
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return emptyAttribution();
    return mergeAttribution(JSON.parse(raw) as Partial<InquiryAttribution>, emptyAttribution());
  } catch {
    return emptyAttribution();
  }
}

export function captureAttributionFromLocation(): InquiryAttribution {
  if (typeof window === "undefined") return emptyAttribution();
  const incoming = attributionFromSearch(window.location.search, window.location.href);
  const merged = mergeAttribution(readStoredAttribution(), incoming);
  try {
    sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // private mode
  }
  return merged;
}

export function sanitizeAttribution(input: Record<string, unknown> | null | undefined): InquiryAttribution {
  const src = input || {};
  const clip = (value: unknown, max: number) => String(value || "").trim().slice(0, max);
  return {
    utm_source: clip(src.utm_source, 300),
    utm_medium: clip(src.utm_medium, 300),
    utm_campaign: clip(src.utm_campaign, 300),
    utm_term: clip(src.utm_term, 300),
    utm_content: clip(src.utm_content, 300),
    gclid: clip(src.gclid, 300),
    page_url: clip(src.page_url, 1000),
  };
}

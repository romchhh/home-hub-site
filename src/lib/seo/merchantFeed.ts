/** Defaults aligned with leveranspolicy (produktion 4–12 v, frakt SE). */
export const MERCHANT_SHIPPING_COUNTRY = "SE";
export const MERCHANT_SHIPPING_SERVICE = "Standard";
/** Flat shipping shown in Merchant feed (SEK). Override with MERCHANT_SHIPPING_SEK. */
export const MERCHANT_SHIPPING_PRICE_SEK = Number(
  process.env.MERCHANT_SHIPPING_SEK?.trim() || "990",
);
/** Production / handling before dispatch (business days). */
export const MERCHANT_MIN_HANDLING_DAYS = 20;
export const MERCHANT_MAX_HANDLING_DAYS = 60;
/** Transit within Sweden (business days). */
export const MERCHANT_MIN_TRANSIT_DAYS = 1;
export const MERCHANT_MAX_TRANSIT_DAYS = 5;
export function merchantShippingPriceSek(): number {
  const n = MERCHANT_SHIPPING_PRICE_SEK;
  return Number.isFinite(n) && n >= 0 ? n : 990;
}

/** Neutral made-to-order line — no promised delivery month. */
export function merchantAvailabilityLabel(locale: "sv" | "en"): string {
  return locale === "sv"
    ? "Tillverkas på beställning – leveranstid bekräftas i offert vid beställning."
    : "Made to order – delivery time is confirmed in the quote upon ordering.";
}

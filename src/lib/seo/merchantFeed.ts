/** Defaults aligned with checkout: free showroom pickup in Sundbyberg. */
export const MERCHANT_SHIPPING_COUNTRY = "SE";
export const MERCHANT_SHIPPING_SERVICE = "Showroom pickup";
/** Pickup is the confirmed default shipping option (SEK). */
export const MERCHANT_SHIPPING_PRICE_SEK = Number(
  process.env.MERCHANT_SHIPPING_SEK?.trim() || "0",
);

export function merchantShippingPriceSek(): number {
  const n = MERCHANT_SHIPPING_PRICE_SEK;
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/** Neutral made-to-order line — no promised delivery month. */
export function merchantAvailabilityLabel(locale: "sv" | "en"): string {
  return locale === "sv"
    ? "Tillverkas på beställning – leveranstid bekräftas i offert vid beställning."
    : "Made to order – delivery time is confirmed in the quote upon ordering.";
}

/** Production and delivery time for goods made to order, counted from a confirmed order. */
export const LEAD_WEEKS_MIN = 6;
export const LEAD_WEEKS_MAX = 10;

/** Business days as Google counts them; handling + transit add up to the weeks above. */
export const TRANSIT_DAYS_MIN = 1;
export const TRANSIT_DAYS_MAX = 3;
export const HANDLING_DAYS_MIN = LEAD_WEEKS_MIN * 5 - TRANSIT_DAYS_MIN;
export const HANDLING_DAYS_MAX = LEAD_WEEKS_MAX * 5 - TRANSIT_DAYS_MAX;

export function estimatedReadyDate(from: Date = new Date()): Date {
  return new Date(from.getTime() + LEAD_WEEKS_MAX * 7 * 24 * 60 * 60 * 1000);
}

export function leadTimeLabel(locale: "sv" | "en", from: Date = new Date()): string {
  const month = new Intl.DateTimeFormat(locale === "sv" ? "sv-SE" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "Europe/Stockholm",
  }).format(estimatedReadyDate(from));
  return locale === "sv"
    ? `Beställningsvara – tillverkas på beställning. Beräknad leveranstid ${LEAD_WEEKS_MIN}–${LEAD_WEEKS_MAX} veckor, klar senast i ${month}.`
    : `On backorder – made to order. Estimated delivery time ${LEAD_WEEKS_MIN}–${LEAD_WEEKS_MAX} weeks, ready by ${month}.`;
}

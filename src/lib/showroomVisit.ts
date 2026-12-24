/** First day the showroom takes visits. */
export const SHOWROOM_OPENS_ON = "2027-01-11";

const HOURS: Record<number, [number, number] | null> = {
  0: null,
  1: [9, 18],
  2: [9, 18],
  3: [9, 18],
  4: [9, 18],
  5: [9, 18],
  6: [10, 15],
};

/** Calendar date in Stockholm, whatever time zone the visitor's device is in. */
function stockholmDate(date: Date): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm" }).format(date);
}

/** Earliest bookable day: tomorrow, but not before the opening. */
export function firstVisitDate(now: Date = new Date()): string {
  const tomorrow = stockholmDate(new Date(now.getTime() + 24 * 60 * 60 * 1000));
  return tomorrow > SHOWROOM_OPENS_ON ? tomorrow : SHOWROOM_OPENS_ON;
}

/** Half-hour start times for a yyyy-mm-dd date; empty on Sundays and for invalid dates. */
export function visitTimes(date: string): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const day = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(day.getTime())) return [];
  const hours = HOURS[day.getUTCDay()];
  if (!hours) return [];
  const times: string[] = [];
  for (let minutes = hours[0] * 60; minutes < hours[1] * 60; minutes += 30) {
    times.push(`${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`);
  }
  return times;
}

export function whatsappProductHref(phone: string, locale: "sv" | "en", name: string, url: string): string {
  const text =
    locale === "sv"
      ? `Hej! Jag är intresserad av ${name}: ${url}`
      : `Hello! I am interested in ${name}: ${url}`;
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

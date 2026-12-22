import type { ContactInfo } from "@/lib/contactInfo";

export type OpeningHoursSpec = {
  dayOfWeek: string | string[];
  opens: string;
  closes: string;
};

const DEFAULT_SPECS: OpeningHoursSpec[] = [
  {
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:00",
    closes: "18:00",
  },
  {
    dayOfWeek: "Saturday",
    opens: "10:00",
    closes: "15:00",
  },
];

const WEEKDAY_MAP: Record<string, string[]> = {
  "mån–fre": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  "man-fre": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  "mon–fri": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  "mon-fri": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  lör: ["Saturday"],
  lor: ["Saturday"],
  sat: ["Saturday"],
  sön: ["Sunday"],
  son: ["Sunday"],
  sun: ["Sunday"],
};

function normalizeDayKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[.]/g, "");
}

function parseTimeRange(raw: string): { opens: string; closes: string } | null {
  const match = raw.match(/(\d{1,2})[:.](\d{2})\s*[–-]\s*(\d{1,2})[:.](\d{2})/);
  if (!match) return null;
  const pad = (h: string, m: string) => `${h.padStart(2, "0")}:${m}`;
  return { opens: pad(match[1], match[2]), closes: pad(match[3], match[4]) };
}

function isClosed(raw: string): boolean {
  return /stängt|closed/i.test(raw);
}

/** Parse footer hour lines into schema.org OpeningHoursSpecification entries. */
export function parseOpeningHoursLines(lines: string[]): OpeningHoursSpec[] {
  const specs: OpeningHoursSpec[] = [];
  for (const line of lines) {
    const [dayPart, ...rest] = line.split(":");
    if (!dayPart || rest.length === 0) continue;
    const hoursPart = rest.join(":").trim();
    if (isClosed(hoursPart) || isClosed(line)) continue;
    const days = WEEKDAY_MAP[normalizeDayKey(dayPart)];
    const range = parseTimeRange(hoursPart);
    if (!days || !range) continue;
    specs.push({
      dayOfWeek: days.length === 1 ? days[0] : days,
      opens: range.opens,
      closes: range.closes,
    });
  }
  return specs;
}

export function openingHoursFromContact(contact: ContactInfo): OpeningHoursSpec[] {
  const fromSv = parseOpeningHoursLines(contact.hours.sv);
  if (fromSv.length > 0) return fromSv;
  const fromEn = parseOpeningHoursLines(contact.hours.en);
  if (fromEn.length > 0) return fromEn;
  return DEFAULT_SPECS;
}

export const DEFAULT_OPENING_HOURS = DEFAULT_SPECS;

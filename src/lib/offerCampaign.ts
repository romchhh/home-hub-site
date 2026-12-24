/** Editable campaign copy for /offers (persisted in site_settings). */
export type OfferCampaignStored = {
  /** Off: no menu link, not in the sitemap, and /offers leads to the catalogue. */
  enabled: boolean;
  titleSv: string;
  titleEmSv: string;
  paragraphsSv: string;
  titleEn: string;
  titleEmEn: string;
  paragraphsEn: string;
};

export type OfferCampaignContent = {
  enabled: boolean;
  title: string;
  titleEm: string;
  paragraphs: string[];
};

export const defaultOfferCampaignStored: OfferCampaignStored = {
  enabled: false,
  titleSv: "Öppningserbjudande –",
  titleEmSv: "fira med oss!",
  paragraphsSv: [
    "Vi öppnar dörrarna till Home Hub i Stockholm och vill fira det tillsammans med dig.",
  ].join("\n\n"),
  titleEn: "Opening offer –",
  titleEmEn: "celebrate with us!",
  paragraphsEn: [
    "We are opening the doors to Home Hub in Stockholm and want to celebrate with you.",
  ].join("\n\n"),
};

function splitParagraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function mergeOfferCampaignStored(
  partial?: Partial<OfferCampaignStored> | null,
): OfferCampaignStored {
  const base = { ...defaultOfferCampaignStored };
  if (!partial) return base;
  base.enabled = partial.enabled === true;
  for (const key of Object.keys(base) as (keyof OfferCampaignStored)[]) {
    if (key === "enabled") continue;
    const value = partial[key];
    if (value === undefined || value === null) continue;
    base[key] = String(value);
  }
  return base;
}

export function resolveOfferCampaign(
  storedInput: Partial<OfferCampaignStored> | null | undefined,
  locale: "sv" | "en",
): OfferCampaignContent {
  const stored = mergeOfferCampaignStored(storedInput);
  if (locale === "en") {
    return {
      enabled: stored.enabled,
      title: stored.titleEn.trim() || defaultOfferCampaignStored.titleEn,
      titleEm: stored.titleEmEn.trim() || defaultOfferCampaignStored.titleEmEn,
      paragraphs: splitParagraphs(stored.paragraphsEn),
    };
  }
  return {
    enabled: stored.enabled,
    title: stored.titleSv.trim() || defaultOfferCampaignStored.titleSv,
    titleEm: stored.titleEmSv.trim() || defaultOfferCampaignStored.titleEmSv,
    paragraphs: splitParagraphs(stored.paragraphsSv),
  };
}

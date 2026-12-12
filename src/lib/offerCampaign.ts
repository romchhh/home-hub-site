/** Editable campaign copy for /offers (persisted in site_settings). */
export type OfferCampaignStored = {
  titleSv: string;
  titleEmSv: string;
  paragraphsSv: string;
  titleEn: string;
  titleEmEn: string;
  paragraphsEn: string;
};

export type OfferCampaignContent = {
  title: string;
  titleEm: string;
  paragraphs: string[];
};

export const defaultOfferCampaignStored: OfferCampaignStored = {
  titleSv: "Öppningserbjudande –",
  titleEmSv: "fira med oss!",
  paragraphsSv: [
    "Vi öppnar dörrarna till Home Hub i Stockholm och vill fira det tillsammans med dig.",
    "Under hela november erbjuder vi 10% rabatt på hela sortimentet — ytterdörrar, innerdörrar och golv.",
    "Det är ditt tillfälle att välja bland exklusiva produkter från noggrant utvalda tillverkare — till ett extra förmånligt pris.",
    "Missa inte chansen. Erbjudandet gäller endast i november.",
  ].join("\n\n"),
  titleEn: "Opening offer –",
  titleEmEn: "celebrate with us!",
  paragraphsEn: [
    "We are opening the doors to Home Hub in Stockholm and want to celebrate with you.",
    "Throughout November we offer 10% off the entire range — entrance doors, interior doors and flooring.",
    "This is your chance to choose from exclusive products by carefully selected manufacturers — at an extra favourable price.",
    "Do not miss it. The offer is valid in November only.",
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
  for (const key of Object.keys(base) as (keyof OfferCampaignStored)[]) {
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
      title: stored.titleEn.trim() || defaultOfferCampaignStored.titleEn,
      titleEm: stored.titleEmEn.trim() || defaultOfferCampaignStored.titleEmEn,
      paragraphs: splitParagraphs(stored.paragraphsEn),
    };
  }
  return {
    title: stored.titleSv.trim() || defaultOfferCampaignStored.titleSv,
    titleEm: stored.titleEmSv.trim() || defaultOfferCampaignStored.titleEmSv,
    paragraphs: splitParagraphs(stored.paragraphsSv),
  };
}

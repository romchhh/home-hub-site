import type { Locale } from "@/lib/i18n";

export type HomepageContentStored = {
  heroTitleSv: string;
  heroTitleEmSv: string;
  heroLeadSv: string;
  heroCtaSv: string;
  heroTitleEn: string;
  heroTitleEmEn: string;
  heroLeadEn: string;
  heroCtaEn: string;
  handlesTitleSv: string;
  handlesTitleEmSv: string;
  handlesTextSv: string;
  handlesCtaSv: string;
  handlesTitleEn: string;
  handlesTitleEmEn: string;
  handlesTextEn: string;
  handlesCtaEn: string;
};

export type HomepageContent = {
  heroTitle: string;
  heroTitleEm: string;
  heroLead: string;
  heroCta: string;
  handlesTitle: string;
  handlesTitleEm: string;
  handlesText: string;
  handlesCta: string;
};

export type CampaignBannerStored = {
  id: string;
  active: boolean;
  startsAt: string;
  endsAt: string;
  textSv: string;
  textEn: string;
  href: string;
  ctaSv: string;
  ctaEn: string;
};

export type AnalyticsSettingsStored = {
  ga4Id: string;
  gtmId: string;
  googleAdsId: string;
  googleAdsConversionSendTo: string;
  metaPixelId: string;
};

export type PageSeoStored = {
  titleSv: string;
  titleEn: string;
  descriptionSv: string;
  descriptionEn: string;
  keywordsSv: string;
  keywordsEn: string;
  h1Sv: string;
  h1En: string;
  ogImage: string;
};

export type SeoPagesStored = Record<string, PageSeoStored>;

export type CrawlFilesStored = {
  llmsTxt: string;
  robotsTxt: string;
};

export const defaultHomepageContentStored: HomepageContentStored = {
  heroTitleSv: "Hem förtjänar",
  heroTitleEmSv: "det bästa.",
  heroLeadSv:
    "Exklusiv design och hantverksmässig kvalitet.\nDirekt från noggrant utvalda tillverkare till ditt rum.",
  heroCtaSv: "Utforska sortimentet",
  heroTitleEn: "Homes deserve",
  heroTitleEmEn: "the best.",
  heroLeadEn:
    "Exclusive design and craftsmanship.\nDirect from carefully selected manufacturers to your space.",
  heroCtaEn: "Explore the range",
  handlesTitleSv: "Design du kan",
  handlesTitleEmSv: "känna.",
  handlesTextSv:
    "Handtaget är det första du tar i när du kommer hem. I showroomet i Sundbyberg kan du känna på designhandtag från italienska Dnd och Olivari, portugisiska Tupai och nederländska Formani – och se hur de passar mot dörr och golv.",
  handlesCtaSv: "Kontakta oss",
  handlesTitleEn: "Design you can",
  handlesTitleEmEn: "feel.",
  handlesTextEn:
    "The handle is the first thing you take hold of when you come home. In the Sundbyberg showroom you can feel designer handles from Italian Dnd and Olivari, Portuguese Tupai and Dutch Formani – and see how they sit with the door and floor.",
  handlesCtaEn: "Contact us",
};

export const defaultAnalyticsSettings: AnalyticsSettingsStored = {
  /** One or more GA4 IDs, comma-separated. The first property holds the history. */
  ga4Id: "G-BRDQP3CR67, G-XP1QS4TGBR",
  gtmId: "GTM-M3WMD66Z",
  googleAdsId: "AW-18539496369",
  googleAdsConversionSendTo: "AW-18539496369/PqU3CLyxkrodELGHqYhF",
  metaPixelId: "1720103662810854",
};

export const emptyPageSeo = (): PageSeoStored => ({
  titleSv: "",
  titleEn: "",
  descriptionSv: "",
  descriptionEn: "",
  keywordsSv: "",
  keywordsEn: "",
  h1Sv: "",
  h1En: "",
  ogImage: "",
});

export const SEO_PAGE_KEYS = [
  "home",
  "about",
  "catalog",
  "contact",
  "offers",
  "partnerships",
  "projects",
  "services",
  "privacy",
  "terms",
  "shipping",
  "returns",
  "cookies",
] as const;

export type SeoPageAdminKey = (typeof SEO_PAGE_KEYS)[number];

function mergeStringFields<T extends Record<string, string>>(
  defaults: T,
  partial?: Partial<T> | null,
): T {
  const base = { ...defaults };
  if (!partial) return base;
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const value = partial[key];
    if (value === undefined || value === null) continue;
    base[key] = String(value) as T[keyof T];
  }
  return base;
}

export function mergeHomepageContentStored(
  partial?: Partial<HomepageContentStored> | null,
): HomepageContentStored {
  return mergeStringFields(defaultHomepageContentStored, partial);
}

export function resolveHomepageContent(
  storedInput: Partial<HomepageContentStored> | null | undefined,
  locale: Locale,
): HomepageContent {
  const stored = mergeHomepageContentStored(storedInput);
  if (locale === "en") {
    return {
      heroTitle: stored.heroTitleEn.trim() || defaultHomepageContentStored.heroTitleEn,
      heroTitleEm: stored.heroTitleEmEn.trim() || defaultHomepageContentStored.heroTitleEmEn,
      heroLead: stored.heroLeadEn.trim() || defaultHomepageContentStored.heroLeadEn,
      heroCta: stored.heroCtaEn.trim() || defaultHomepageContentStored.heroCtaEn,
      handlesTitle: stored.handlesTitleEn.trim() || defaultHomepageContentStored.handlesTitleEn,
      handlesTitleEm:
        stored.handlesTitleEmEn.trim() || defaultHomepageContentStored.handlesTitleEmEn,
      handlesText: stored.handlesTextEn.trim() || defaultHomepageContentStored.handlesTextEn,
      handlesCta: stored.handlesCtaEn.trim() || defaultHomepageContentStored.handlesCtaEn,
    };
  }
  return {
    heroTitle: stored.heroTitleSv.trim() || defaultHomepageContentStored.heroTitleSv,
    heroTitleEm: stored.heroTitleEmSv.trim() || defaultHomepageContentStored.heroTitleEmSv,
    heroLead: stored.heroLeadSv.trim() || defaultHomepageContentStored.heroLeadSv,
    heroCta: stored.heroCtaSv.trim() || defaultHomepageContentStored.heroCtaSv,
    handlesTitle: stored.handlesTitleSv.trim() || defaultHomepageContentStored.handlesTitleSv,
    handlesTitleEm:
      stored.handlesTitleEmSv.trim() || defaultHomepageContentStored.handlesTitleEmSv,
    handlesText: stored.handlesTextSv.trim() || defaultHomepageContentStored.handlesTextSv,
    handlesCta: stored.handlesCtaSv.trim() || defaultHomepageContentStored.handlesCtaSv,
  };
}

export function mergeAnalyticsSettings(
  partial?: Partial<AnalyticsSettingsStored> | null,
): AnalyticsSettingsStored {
  return mergeStringFields(defaultAnalyticsSettings, partial);
}

export function mergePageSeo(partial?: Partial<PageSeoStored> | null): PageSeoStored {
  return mergeStringFields(emptyPageSeo(), partial);
}

export function mergeSeoPages(partial?: SeoPagesStored | null): SeoPagesStored {
  const out: SeoPagesStored = {};
  for (const key of SEO_PAGE_KEYS) {
    out[key] = mergePageSeo(partial?.[key]);
  }
  return out;
}

export function mergeCrawlFiles(
  partial?: Partial<CrawlFilesStored> | null,
): CrawlFilesStored {
  return {
    llmsTxt: String(partial?.llmsTxt ?? ""),
    robotsTxt: String(partial?.robotsTxt ?? ""),
  };
}

export function normalizeCampaigns(
  input?: CampaignBannerStored[] | null,
): CampaignBannerStored[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((row, index) => ({
      id: String(row.id || `campaign-${index + 1}`),
      active: Boolean(row.active),
      startsAt: String(row.startsAt || ""),
      endsAt: String(row.endsAt || ""),
      textSv: String(row.textSv || ""),
      textEn: String(row.textEn || ""),
      href: String(row.href || ""),
      ctaSv: String(row.ctaSv || ""),
      ctaEn: String(row.ctaEn || ""),
    }))
    .filter((row) => row.textSv.trim() || row.textEn.trim());
}

function parseDateBound(value: string, endOfDay: boolean): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const iso = trimmed.length <= 10 ? `${trimmed}T${endOfDay ? "23:59:59" : "00:00:00"}` : trimmed;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

export function isCampaignVisible(
  campaign: CampaignBannerStored,
  now: Date = new Date(),
): boolean {
  if (!campaign.active) return false;
  const t = now.getTime();
  const start = parseDateBound(campaign.startsAt, false);
  const end = parseDateBound(campaign.endsAt, true);
  if (start != null && t < start) return false;
  if (end != null && t > end) return false;
  return Boolean(campaign.textSv.trim() || campaign.textEn.trim());
}

export function activeCampaigns(
  campaigns: CampaignBannerStored[],
  now: Date = new Date(),
): CampaignBannerStored[] {
  return campaigns.filter((c) => isCampaignVisible(c, now));
}

export function campaignCopy(
  campaign: CampaignBannerStored,
  locale: Locale,
): { text: string; cta: string; href: string } {
  return {
    text: (locale === "en" ? campaign.textEn : campaign.textSv).trim() || campaign.textSv || campaign.textEn,
    cta: (locale === "en" ? campaign.ctaEn : campaign.ctaSv).trim(),
    href: campaign.href.trim(),
  };
}

import "server-only";

import {
  getAnalyticsSettingsStored,
  getCampaignsStored,
  getCrawlFilesStored,
  getHomepageContentStored,
  getSeoPagesStored,
} from "@/lib/admin/queries";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import type { Locale } from "@/lib/i18n";
import {
  activeCampaigns,
  defaultAnalyticsSettings,
  defaultHomepageContentStored,
  mergeAnalyticsSettings,
  mergeCrawlFiles,
  mergeHomepageContentStored,
  mergeSeoPages,
  normalizeCampaigns,
  resolveHomepageContent,
  type AnalyticsSettingsStored,
  type CampaignBannerStored,
  type CrawlFilesStored,
  type HomepageContent,
  type SeoPagesStored,
} from "@/lib/siteContent";

function safeDb<T>(read: () => T, fallback: T): T {
  if (!isAdminDbEnabled()) return fallback;
  try {
    return read();
  } catch {
    return fallback;
  }
}

export function getHomepageContent(locale: Locale): HomepageContent {
  const stored = safeDb(
    () => getHomepageContentStored(),
    mergeHomepageContentStored(defaultHomepageContentStored),
  );
  return resolveHomepageContent(stored, locale);
}

export function getActiveCampaignBanners(): CampaignBannerStored[] {
  const stored = safeDb(() => getCampaignsStored(), []);
  return activeCampaigns(normalizeCampaigns(stored));
}

export function getAnalyticsSettings(): AnalyticsSettingsStored {
  return safeDb(
    () => getAnalyticsSettingsStored(),
    mergeAnalyticsSettings(defaultAnalyticsSettings),
  );
}

export function getSeoPages(): SeoPagesStored {
  return safeDb(() => getSeoPagesStored(), mergeSeoPages());
}

export function getCrawlFiles(): CrawlFilesStored {
  return safeDb(() => getCrawlFilesStored(), mergeCrawlFiles());
}

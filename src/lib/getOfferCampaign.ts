import { getOfferCampaignStored } from "@/lib/admin/queries";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import type { Locale } from "@/lib/i18n";
import {
  mergeOfferCampaignStored,
  resolveOfferCampaign,
  type OfferCampaignContent,
} from "@/lib/offerCampaign";

export function getOfferCampaign(locale: Locale): OfferCampaignContent {
  if (!isAdminDbEnabled()) {
    return resolveOfferCampaign(mergeOfferCampaignStored(), locale);
  }
  try {
    return resolveOfferCampaign(getOfferCampaignStored(), locale);
  } catch {
    return resolveOfferCampaign(mergeOfferCampaignStored(), locale);
  }
}

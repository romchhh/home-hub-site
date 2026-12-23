import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { localePath } from "@/lib/i18n";
import { campaignCopy, type CampaignBannerStored } from "@/lib/siteContent";

export function CampaignBanner({
  locale,
  campaigns,
}: {
  locale: Locale;
  campaigns: CampaignBannerStored[];
}) {
  if (campaigns.length === 0) return null;
  const campaign = campaigns[0];
  const copy = campaignCopy(campaign, locale);
  if (!copy.text) return null;

  const href = copy.href
    ? copy.href.startsWith("http")
      ? copy.href
      : localePath(locale, copy.href.startsWith("/") ? copy.href : `/${copy.href}`)
    : "";

  return (
    <div className="campaign-banner" role="region" aria-label={locale === "sv" ? "Kampanj" : "Campaign"}>
      <p>
        {copy.text}
        {href && copy.cta ? (
          <>
            {" "}
            <Link href={href}>{copy.cta}</Link>
          </>
        ) : null}
      </p>
    </div>
  );
}

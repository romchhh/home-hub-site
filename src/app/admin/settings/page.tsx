import CheckoutSettingsForm from "@/components/admin/CheckoutSettingsForm";
import PageBreadcrumb from "@/components/admin/PageBreadCrumb";
import SettingsForm from "@/components/admin/SettingsForm";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import {
  getCheckoutSettingsStored,
  getContactInfoStored,
  getInquiryToEmailsSetting,
  getOfferCampaignStored,
} from "@/lib/admin/queries";
import { mergeCheckoutSettings } from "@/lib/checkoutSettings";
import { mergeContactInfoStored } from "@/lib/contactInfo";
import { mergeOfferCampaignStored } from "@/lib/offerCampaign";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  const inquiryToEmails = isAdminDbEnabled() ? getInquiryToEmailsSetting() : "";
  const contact = isAdminDbEnabled()
    ? getContactInfoStored()
    : mergeContactInfoStored();
  const offerCampaign = isAdminDbEnabled()
    ? getOfferCampaignStored()
    : mergeOfferCampaignStored();
  const checkoutSettings = isAdminDbEnabled()
    ? getCheckoutSettingsStored()
    : mergeCheckoutSettings();
  const envFallback = process.env.INQUIRY_TO_EMAIL?.trim() || "";
  const siteUrl = getSiteUrl();

  return (
    <div data-tour="tour-settings-page">
      <PageBreadcrumb pageTitle="Settings" />
      <div className="mb-6">
        <CheckoutSettingsForm
          initial={checkoutSettings}
          adminDbEnabled={isAdminDbEnabled()}
        />
      </div>
      <SettingsForm
        initialInquiryToEmails={inquiryToEmails}
        initialContact={contact}
        initialOfferCampaign={offerCampaign}
        system={{
          siteUrl,
          emailFromConfigured: Boolean(process.env.EMAIL_FROM?.trim()),
          resendConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
          inquiryEnvFallback: envFallback,
          adminDbEnabled: isAdminDbEnabled(),
          feedXml: `${siteUrl}/feeds/products.xml`,
          feedJson: `${siteUrl}/feeds/products.json`,
        }}
      />
    </div>
  );
}

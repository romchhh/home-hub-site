import { AttributionCapture } from "@/components/AttributionCapture";
import { ContactClickTracker } from "@/components/ContactClickTracker";
import { CampaignBanner } from "@/components/CampaignBanner";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { LocaleHtmlLang } from "@/components/LocaleHtmlLang";
import { ScrollToTopOnNavigate } from "@/components/ScrollToTopOnNavigate";
import { notFound } from "next/navigation";
import { CartDrawer } from "@/components/CartDrawer";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { FloatingContactButton } from "@/components/FloatingContactButton";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CartProvider } from "@/context/CartContext";
import { RequestProvider } from "@/context/RequestContext";
import { SavedItemsProvider } from "@/context/SavedItemsContext";
import { getDictionary } from "@/dictionaries";
import { getVisiblePdfCatalogs } from "@/lib/getPdfCatalogs";
import { getOfferCampaign } from "@/lib/getOfferCampaign";
import { getCheckoutSettings } from "@/lib/getCheckoutSettings";
import { getContactInfo } from "@/lib/getContactInfo";
import { getActiveCampaignBanners } from "@/lib/getSiteContent";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonLd";
import { isLocale, locales, type Locale } from "@/lib/i18n";

/**
 * Locale shells still prerender via generateStaticParams.
 * Do not force-static the whole tree — catalog/home/contact settings must read the
 * live DB after admin edits without a full rebuild.
 */
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const contact = getContactInfo();
  const checkout = getCheckoutSettings();
  const campaigns = getActiveCampaignBanners();
  const showOffers = getOfferCampaign(locale).enabled;
  const showCatalogs = getVisiblePdfCatalogs().length > 0;

  return (
    <RequestProvider dict={dict} messengers={contact.messengers}>
      <SavedItemsProvider>
        <CartProvider cartEnabled={checkout.cartEnabled}>
          <LocaleHtmlLang locale={locale} />
          <AttributionCapture />
          <ContactClickTracker />
          <Suspense fallback={null}>
            <ScrollToTopOnNavigate />
          </Suspense>
          <CampaignBanner locale={locale} campaigns={campaigns} />
          <JsonLd
            data={[
              organizationJsonLd(locale, dict.meta.description, contact),
              websiteJsonLd(locale),
            ]}
          />
          <Header locale={locale} dict={dict} showOffers={showOffers} showCatalogs={showCatalogs} />
          <main lang={locale === "en" ? "en-GB" : "sv-SE"} className="page-gutter-x flex-1">
            {children}
          </main>
          <Footer locale={locale} dict={dict} contact={contact} showOffers={showOffers} showCatalogs={showCatalogs} />
          <FloatingContactButton locale={locale} dict={dict} />
          <CookieConsentBanner locale={locale} dict={dict} />
          <CartDrawer locale={locale} dict={dict} />
        </CartProvider>
      </SavedItemsProvider>
    </RequestProvider>
  );
}

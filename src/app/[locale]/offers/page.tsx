import { ContactSection } from "@/components/ContactSection";
import { JsonLd } from "@/components/JsonLd";
import { OffersActions } from "@/components/OffersActions";
import { PageHead } from "@/components/PageHead";
import { getDictionary } from "@/dictionaries";
import { getOfferCampaign } from "@/lib/getOfferCampaign";
import { isLocale, localePath, type Locale } from "@/lib/i18n";
import { generateLocalePageMetadata } from "@/lib/seo/generatePageMetadata";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/seo/jsonLd";
import { getSeoForPage } from "@/lib/seo/pageMeta";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/offers">) {
  const { locale } = await params;
  return generateLocalePageMetadata(locale, "offers");
}

export default async function OffersPage({ params }: PageProps<"/[locale]/offers">) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const campaign = getOfferCampaign(locale);
  if (!campaign.enabled) redirect(localePath(locale, "/catalog"));
  const o = dict.offers;
  const seo = getSeoForPage(locale, "offers");

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd(locale, {
            path: "/offers",
            name: seo.title,
            description: seo.description,
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "" },
            { name: o.breadcrumb, path: "/offers" },
          ]),
        ]}
      />
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={o.breadcrumb}
        title={campaign.title}
        titleEm={campaign.titleEm}
        lead={campaign.paragraphs[0]}
      />
      <section className="site-section site-section--tight-top">
        <div className="notice">
          <div className="notice-body">
            {campaign.paragraphs.slice(1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <OffersActions cta={dict.nav.contactCta} className="notice-actions text-left" />
        </div>
      </section>
      <ContactSection dict={dict} />
    </>
  );
}

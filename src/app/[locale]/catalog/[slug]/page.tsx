import { ContactSection } from "@/components/ContactSection";
import { DoorDetailView } from "@/components/DoorDetailView";
import { JsonLd } from "@/components/JsonLd";
import { getDictionary } from "@/dictionaries";
import {
  getAllModelSlugs,
  getCatalogCategories,
  getModelBySlug,
  getModels,
  getRelatedModels,
} from "@/lib/catalog";
import { availabilityLabel, normalizeAvailability } from "@/lib/availability";
import { getCheckoutSettings } from "@/lib/getCheckoutSettings";
import { categoryPublicPath } from "@/lib/categoryDefaults";
import { buildProductMetaDescription } from "@/lib/productMeta";
import { getPublishedProductReviews } from "@/lib/productReviews";
import { merchantShippingPriceSek } from "@/lib/seo/merchantFeed";
import { createPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/jsonLd";
import { isLocale, locales, type Locale } from "@/lib/i18n";
import { notFound } from "next/navigation";

/** Live product + reviews from admin DB. */
export const dynamic = "force-dynamic";
/** Unknown slugs (e.g. newly added in admin) still resolve. */
export const dynamicParams = true;

export function generateStaticParams() {
  const slugs = getAllModelSlugs();
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

import { getContactInfo } from "@/lib/getContactInfo";
import { whatsappProductHref } from "@/lib/showroomVisit";
import { absoluteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/catalog/[slug]">) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) return {};
  const locale = localeParam as Locale;
  const model = getModelBySlug(slug, locale);
  if (!model) return {};
  const dict = getDictionary(locale);
  const description = buildProductMetaDescription({
    locale,
    description: model.metaDescription || model.description,
    priceSek: model.metaDescription ? 0 : model.priceSek,
    perSqm: model.category === "flooring",
    fromLabel: dict.catalog.priceFrom,
    override: model.metaDescription,
  });

  return createPageMetadata({
    locale,
    path: `/catalog/${slug}`,
    title: model.metaTitle || `${model.name} — ${model.label}`,
    description,
    image: model.ogImage || model.image,
    keywords: model.metaKeywords
      ? model.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean)
      : [
          model.name,
          model.label,
          model.material,
          locale === "sv" ? "dörrar Stockholm" : "doors Stockholm",
          "Home Hub",
        ],
  });
}

export default async function DoorPage({
  params,
}: PageProps<"/[locale]/catalog/[slug]">) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const model = getModelBySlug(slug, locale);
  if (!model) notFound();

  const dict = getDictionary(locale);
  const all = getModels(locale);
  const related = getRelatedModels(model, all, 4);
  const reviews = getPublishedProductReviews(slug, locale);
  const checkout = getCheckoutSettings();
  const category = getCatalogCategories(locale).find((c) => c.slug === model.category);
  const categoryPath = categoryPublicPath(model.category);

  return (
    <>
      <JsonLd
        data={[
          productJsonLd(locale, model, reviews, merchantShippingPriceSek(checkout)),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "" },
            { name: dict.catalog.breadcrumb, path: "/catalog" },
            { name: category?.name || model.label, path: categoryPath },
            { name: model.name },
          ]),
        ]}
      />
      <section className="site-section site-section--tight-top">
        <DoorDetailView
          locale={locale}
          dict={dict}
          model={model}
          related={related}
          catalogModels={all}
          reviews={reviews}
          cartEnabled={checkout.cartEnabled}
          whatsappHref={whatsappProductHref(
            getContactInfo().phone,
            locale,
            model.name,
            absoluteUrl(locale, `/catalog/${model.slug}`),
          )}
          availabilityNote={availabilityLabel(
            normalizeAvailability(model.availability),
            locale,
          )}
        />
      </section>
      <ContactSection dict={dict} />
    </>
  );
}

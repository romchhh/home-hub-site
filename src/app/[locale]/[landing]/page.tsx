import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BoverketGrantBlock } from "@/components/BoverketGrantBlock";
import { ContactRequestForm } from "@/components/ContactRequestForm";
import { JsonLd } from "@/components/JsonLd";
import { LandingActions } from "@/components/LandingActions";
import { PageHead } from "@/components/PageHead";
import { ProductCard } from "@/components/ProductCard";
import { ServiceCard } from "@/components/ServiceCard";
import { ShowroomVisitSection } from "@/components/ShowroomVisitSection";
import { getDictionary } from "@/dictionaries";
import { getCatalogCategories, getModels } from "@/lib/catalog";
import { categoryPublicPath } from "@/lib/categoryDefaults";
import { formatPublishedPrice } from "@/lib/formatPrice";
import { getContactInfo } from "@/lib/getContactInfo";
import { isLocale, localePath, type Locale } from "@/lib/i18n";
import { landingByPath, type LandingPage } from "@/lib/landingPages";
import { breadcrumbJsonLd, faqPageJsonLd, itemListJsonLd, webPageJsonLd } from "@/lib/seo/jsonLd";
import { createPageMetadata } from "@/lib/seo/metadata";
import { firstVisitDate, SHOWROOM_OPENS_ON } from "@/lib/showroomVisit";

export const dynamic = "force-dynamic";

const MODELS_SHOWN = 12;

type Params = { params: Promise<{ locale: string; landing: string }> };

function find(localeParam: string, landing: string): { locale: Locale; page: LandingPage } | null {
  if (!isLocale(localeParam)) return null;
  const page = landingByPath(`/${landing}`);
  return page ? { locale: localeParam as Locale, page } : null;
}

export async function generateMetadata({ params }: Params) {
  const { locale: localeParam, landing } = await params;
  const found = find(localeParam, landing);
  if (!found) notFound();
  const { locale, page } = found;
  const copy = page.copy[locale];
  return createPageMetadata({
    locale,
    path: page.paths[locale],
    title: copy.metaTitle,
    description: copy.metaDescription,
  });
}

export default async function LandingRoutePage({ params }: Params) {
  const { locale: localeParam, landing } = await params;
  const found = find(localeParam, landing);
  if (!found) notFound();
  const { locale, page } = found;
  const path = page.paths[locale];
  if (`/${landing}` !== path) permanentRedirect(localePath(locale, path));

  const dict = getDictionary(locale);
  const copy = page.copy[locale];
  const contact = getContactInfo();
  const l = dict.landing;

  const models = page.category ? getModels(locale).filter((m) => m.category === page.category) : [];
  const priced = models.filter((m) => m.priceSek > 0);
  const shown = [...priced, ...models.filter((m) => m.priceSek <= 0)].slice(0, MODELS_SHOWN);
  const lowest = priced.length > 0 ? Math.min(...priced.map((m) => m.priceSek)) : 0;
  const fromPrice = formatPublishedPrice(locale, lowest, {
    withFromPrefix: true,
    fromLabel: dict.catalog.priceFrom,
  });
  const category = getCatalogCategories(locale).find((c) => c.slug === page.category);
  const beforeOpening = firstVisitDate() === SHOWROOM_OPENS_ON;

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd(locale, { path, name: copy.metaTitle, description: copy.metaDescription }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "" },
            { name: copy.breadcrumb, path },
          ]),
          ...(shown.length > 0
            ? [
                itemListJsonLd(
                  locale,
                  copy.modelsTitle,
                  shown.map((m) => ({ name: m.name, path: `/catalog/${m.slug}`, image: m.image })),
                ),
              ]
            : []),
          ...(copy.faq.length > 0 ? [faqPageJsonLd(copy.faq)] : []),
        ]}
      />
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={copy.breadcrumb}
        title={copy.title}
        titleEm={copy.titleEm}
        lead={copy.lead}
      />

      {page.key === "showroom" ? (
        <>
          {beforeOpening ? <p className="landing-notice">{dict.request.visitOpening}</p> : null}
          <ShowroomVisitSection
            locale={locale}
            dict={dict}
            contact={contact}
            title={dict.showroom.visitTitle}
            showMap
          />
        </>
      ) : (
        <section className="site-section site-section--tight-top landing-intro">
          {fromPrice ? <p className="landing-price">{fromPrice}</p> : null}
          <LandingActions
            bookLabel={dict.doorPage.bookVisit}
            quoteLabel={l.quote}
            topic={copy.breadcrumb}
          />
        </section>
      )}

      <section className="site-section site-section--tight-top">
        <div className="services-grid landing-facts">
          {copy.facts.map((fact, index) => (
            <ServiceCard key={fact.title} index={`0${index + 1}`} title={fact.title} text={fact.text} />
          ))}
        </div>
      </section>

      {page.key === "showroom" ? (
        <section className="site-section landing-booking" id="boka">
          <h2 className="type-section-title">{dict.request.visitTitle}</h2>
          <ContactRequestForm
            dict={dict}
            messengers={contact.messengers}
            options={{ intent: "visit", source: "Showroom page · Showroom visit" }}
          />
        </section>
      ) : null}

      {shown.length > 0 ? (
        <section className="site-section">
          <h2 className="type-section-title landing-models-title">{copy.modelsTitle}</h2>
          <div className="catalog-products">
            {shown.map((model) => (
              <ProductCard
                key={model.slug}
                locale={locale}
                model={model}
                priceFromLabel={dict.catalog.priceFrom}
                detailsLabel={dict.catalog.details}
              />
            ))}
          </div>
          {page.category ? (
            <Link
              href={localePath(locale, categoryPublicPath(page.category))}
              className="landing-all-link"
            >
              {l.showAll.replace("{count}", String(models.length))}
            </Link>
          ) : null}
        </section>
      ) : null}

      {page.key === "entrance" ? (
        <section className="site-section">
          <BoverketGrantBlock locale={locale} variant="long" extra={category?.extra} />
        </section>
      ) : null}

      {copy.faq.length > 0 ? (
        <section className="faq-block site-section">
          <h2>{l.faqTitle}</h2>
          <div>
            {copy.faq.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {page.key !== "showroom" ? (
        <ShowroomVisitSection
          locale={locale}
          dict={dict}
          contact={contact}
          title={dict.showroom.visitTitle}
          lead={beforeOpening ? dict.request.visitOpening : undefined}
          showMap={false}
        />
      ) : null}
    </>
  );
}

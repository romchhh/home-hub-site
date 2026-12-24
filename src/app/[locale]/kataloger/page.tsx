import Image from "next/image";
import { notFound } from "next/navigation";
import { ContactSection } from "@/components/ContactSection";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { getDictionary } from "@/dictionaries";
import { getVisiblePdfCatalogs } from "@/lib/getPdfCatalogs";
import { isLocale, type Locale } from "@/lib/i18n";
import { mediaUrl } from "@/lib/mediaUrl";
import {
  formatFileSize,
  pdfCatalogDescription,
  pdfCatalogTitle,
  pdfDownloadName,
  type PdfCatalogGroup,
} from "@/lib/pdfCatalogs";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/seo/jsonLd";
import { createPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

const PATH = "/kataloger";
type Params = { params: Promise<{ locale: string }> };

const GROUPS: PdfCatalogGroup[] = ["homehub", "handles"];

export async function generateMetadata({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const c = getDictionary(locale as Locale).pdfCatalogs;
  return createPageMetadata({
    locale: locale as Locale,
    path: PATH,
    title: c.metaTitle,
    description: c.metaDescription,
    noIndex: getVisiblePdfCatalogs().length === 0,
  });
}

export default async function CatalogsPage({ params }: Params) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const c = dict.pdfCatalogs;
  const catalogs = getVisiblePdfCatalogs();

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd(locale, { path: PATH, name: c.metaTitle, description: c.metaDescription }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "" },
            { name: dict.nav.catalogs, path: PATH },
          ]),
        ]}
      />
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={dict.nav.catalogs}
        title={c.title}
        titleEm={c.titleEm}
        lead={c.lead}
      />
      {catalogs.length === 0 ? <p className="landing-notice">{c.empty}</p> : null}
      {GROUPS.map((group) => {
        const items = catalogs.filter((catalog) => catalog.group === group);
        if (items.length === 0) return null;
        return (
          <section key={group} className="site-section site-section--tight-top">
            <h2 className="type-section-title landing-models-title">{c.groups[group]}</h2>
            <ul className="pdf-catalogs">
              {items.map((catalog) => {
                const title = pdfCatalogTitle(catalog, locale);
                const description = pdfCatalogDescription(catalog, locale);
                const href = `/files/${catalog.file}`;
                return (
                  <li key={catalog.id} className="pdf-catalog">
                    <a href={href} target="_blank" rel="noopener" className="pdf-catalog-cover" tabIndex={-1} aria-hidden>
                      {catalog.cover ? (
                        <Image
                          src={mediaUrl(catalog.cover)}
                          alt=""
                          fill
                          className="object-contain"
                          sizes="(max-width: 767px) 90vw, 30vw"
                        />
                      ) : (
                        <span>PDF</span>
                      )}
                    </a>
                    <h3>{title}</h3>
                    {description ? <p>{description}</p> : null}
                    <div className="pdf-catalog-actions">
                      <a href={href} target="_blank" rel="noopener" aria-label={`${c.view}: ${title}`}>
                        {c.view}
                      </a>
                      <a href={href} download={pdfDownloadName(title)} aria-label={`${c.download}: ${title}`}>
                        {c.download} ({formatFileSize(catalog.size, locale)})
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <ContactSection dict={dict} />
    </>
  );
}

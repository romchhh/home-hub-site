import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BoverketGrantBlock } from "@/components/BoverketGrantBlock";
import { CatalogClient } from "@/components/CatalogClient";
import { ContactSection } from "@/components/ContactSection";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { getDictionary } from "@/dictionaries";
import { getCatalogCategories, getModels } from "@/lib/catalog";
import { categoryPublicPath } from "@/lib/categoryDefaults";
import { isLocale, localePath, type Locale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/seo/metadata";
import {
  breadcrumbJsonLd,
  collectionPageJsonLd,
  itemListJsonLd,
} from "@/lib/seo/jsonLd";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/kategori/[slug]">) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) return {};
  const locale = localeParam as Locale;
  const category = getCatalogCategories(locale).find((c) => c.slug === slug);
  if (!category) return {};
  return createPageMetadata({
    locale,
    path: categoryPublicPath(slug),
    title: category.metaTitle || category.h1 || category.name,
    description: category.metaDescription || category.description || category.name,
    image: category.ogImage,
    keywords: category.metaKeywords
      ? category.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean)
      : undefined,
  });
}

export default async function CategoryPage({
  params,
}: PageProps<"/[locale]/kategori/[slug]">) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const categories = getCatalogCategories(locale);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const models = getModels(locale).filter((m) => m.category === slug);
  const path = categoryPublicPath(slug);
  const title = category.metaTitle || category.h1 || category.name;
  const description = category.metaDescription || category.description || category.name;

  return (
    <>
      <JsonLd
        data={[
          collectionPageJsonLd(locale, { path, name: title, description }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "" },
            { name: dict.catalog.breadcrumb, path: "/catalog" },
            { name: category.name, path },
          ]),
          itemListJsonLd(
            locale,
            title,
            models.map((m) => ({
              name: m.name,
              path: `/catalog/${m.slug}`,
              image: m.image,
            })),
          ),
        ]}
      />
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={category.name}
        breadcrumbTrail={[
          { label: dict.catalog.breadcrumb, href: localePath(locale, "/catalog") },
        ]}
        title={category.h1 || category.name}
        lead={category.description}
      />
      {slug === "entrance" ? (
        <section className="site-section site-section--tight-top">
          <BoverketGrantBlock locale={locale} variant="long" extra={category.extra} />
        </section>
      ) : category.extra ? (
        <section className="site-section site-section--tight-top">
          <BoverketGrantBlock locale={locale} variant="long" extra={category.extra} />
        </section>
      ) : null}
      <Suspense fallback={null}>
        <CatalogClient
          locale={locale}
          dict={dict}
          models={getModels(locale)}
          categories={categories}
          lockedCategory={slug}
        />
      </Suspense>
      <ContactSection dict={dict} />
    </>
  );
}

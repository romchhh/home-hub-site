import { JsonLd } from "@/components/JsonLd";
import { LegalDocument } from "@/components/LegalDocument";
import { PageHead } from "@/components/PageHead";
import { getDictionary } from "@/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { canonicalLegalPath } from "@/lib/routes";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/seo/jsonLd";
import { getSeoForPage } from "@/lib/seo/pageMeta";
import { notFound } from "next/navigation";

type PolicyKey = "terms" | "shipping" | "returns";

export function PolicyPage({
  localeParam,
  policy,
}: {
  localeParam: string;
  policy: PolicyKey;
}) {
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const legal = dict.legal;
  const seo = getSeoForPage(locale, policy);
  const path = canonicalLegalPath(locale, policy);
  const title =
    policy === "terms"
      ? legal.termsTitle
      : policy === "shipping"
        ? legal.shippingTitle
        : legal.returnsTitle;
  const intro =
    policy === "terms"
      ? legal.termsIntro
      : policy === "shipping"
        ? legal.shippingIntro
        : legal.returnsIntro;
  const sections =
    policy === "terms"
      ? legal.termsSections
      : policy === "shipping"
        ? legal.shippingSections
        : legal.returnsSections;

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd(locale, {
            path,
            name: seo.title,
            description: seo.description,
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "" },
            { name: title, path },
          ]),
        ]}
      />
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={title}
        title={title}
      />
      <LegalDocument intro={intro} sections={sections} />
    </>
  );
}

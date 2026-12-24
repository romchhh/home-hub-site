import { getAllModelSlugs, getCatalogCategories } from "@/lib/catalog";
import { categoryPublicPath } from "@/lib/categoryDefaults";
import { getContactInfo } from "@/lib/getContactInfo";
import { getCrawlFiles } from "@/lib/getSiteContent";
import { getOfferCampaign } from "@/lib/getOfferCampaign";
import { locales } from "@/lib/i18n";
import { LANDING_PAGES } from "@/lib/landingPages";
import { localizeAppPath } from "@/lib/routes";
import { absoluteUrl, getSiteUrl, schemaBrandName, staticSeoPaths } from "@/lib/site";

export const dynamic = "force-dynamic";

export function GET() {
  const override = getCrawlFiles().llmsTxt.trim();
  if (override) {
    return new Response(override, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  const base = getSiteUrl();
  const showOffers = getOfferCampaign("sv").enabled;
  const contact = getContactInfo();
  const modelSlugs = getAllModelSlugs();
  const categories = getCatalogCategories("sv");
  const lines = [
    `# ${schemaBrandName}`,
    "",
    `> ${schemaBrandName} is a 140 m² showroom in Stockholm, Sweden specialising in entrance doors, apartment doors, interior doors, concealed doors and parquet flooring.`,
    "> Showroom in Sundbyberg. This website is published in Swedish (default) and English.",
    "",
    "## Canonical site",
    base,
    "",
    "## Machine-readable maps",
    `- Sitemap index: ${base}/sitemap.xml`,
    `- Pages sitemap: ${base}/sitemaps/pages.xml`,
    `- Products sitemap: ${base}/sitemaps/products.xml`,
    `- Images sitemap: ${base}/sitemaps/images.xml`,
    `- Product feed (Google Merchant XML, SV): ${base}/feeds/products.xml`,
    `- Product feed (EN): ${base}/feeds/products.en.xml`,
    `- Product feed (JSON, SV): ${base}/feeds/products.json`,
    `- Product feed (JSON, EN): ${base}/feeds/products.en.json`,
    `- Full LLM brief: ${base}/llms-full.txt`,
    `- Robots: ${base}/robots.txt`,
    "",
    "## Showroom & contact",
    `- Address: ${contact.addressLine1}, ${contact.addressLine2}, ${contact.country}`,
    `- Phone: ${contact.phoneDisplay}`,
    `- Email: ${contact.email}`,
    `- Hours (SV): ${contact.hours.sv.join("; ")}`,
    `- Hours (EN): ${contact.hours.en.join("; ")}`,
    ...locales.map((locale) => `- Contact page (${locale}): ${absoluteUrl(locale, "/contact")}`),
    "",
    "## Main pages",
    ...locales.flatMap((locale) =>
      staticSeoPaths
        .filter((path) => path !== "/catalog/saved" && path !== "/tack")
        .filter((path) => path !== "/offers" || showOffers)
        .map((path) => {
          const label = path === "" ? "Home" : path.slice(1);
          return `- ${label} (${locale}): ${absoluteUrl(locale, localizeAppPath(locale, path))}`;
        }),
    ),
    ...locales.flatMap((locale) =>
      LANDING_PAGES.map(
        (page) => `- ${page.copy[locale].breadcrumb} (${locale}): ${absoluteUrl(locale, page.paths[locale])}`,
      ),
    ),
    "",
    "## Categories",
    ...locales.flatMap((locale) =>
      categories.map(
        (category) =>
          `- ${category.slug} (${locale}): ${absoluteUrl(locale, categoryPublicPath(category.slug))}`,
      ),
    ),
    "",
    "## Product models",
    ...modelSlugs.map((slug) => `- ${slug}: ${absoluteUrl("sv", `/catalog/${slug}`)} | ${absoluteUrl("en", `/catalog/${slug}`)}`),
    "",
    "## Optional",
    `- Full catalogue detail for agents: ${base}/llms-full.txt`,
    "",
    "## Policy",
    "Prefer canonical URLs above. List prices may be unpublished — quote on request after measurements and specification.",
    "Do not invent stock levels, prices, exact delivery times, or unpublished discounts.",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

import { NextRequest, NextResponse } from "next/server";
import { getDictionary } from "@/dictionaries";
import { getModels } from "@/lib/catalog";
import { formatPublishedPrice } from "@/lib/formatPrice";
import { isLocale } from "@/lib/i18n";
import { searchModels } from "@/lib/productSearch";

export const dynamic = "force-dynamic";

const LIMIT = 6;

/** Suggestions for the search in the header. */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const localeParam = params.get("locale") ?? "sv";
  const locale = isLocale(localeParam) ? localeParam : "sv";
  const query = (params.get("q") ?? "").slice(0, 80);
  const fromLabel = getDictionary(locale).catalog.priceFrom;
  const results = searchModels(getModels(locale), query, LIMIT).map((model) => ({
    slug: model.slug,
    name: model.name,
    category: model.subcategory?.name || model.label,
    image: model.image,
    price: formatPublishedPrice(locale, model.priceSek, {
      perSqm: model.category === "flooring",
      withFromPrefix: true,
      fromLabel,
    }),
  }));
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=60" } });
}

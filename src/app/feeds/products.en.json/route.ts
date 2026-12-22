import { buildProductFeedJson } from "@/lib/seo/productFeed";

export const dynamic = "force-dynamic";

export function GET() {
  const body = buildProductFeedJson("en");
  return Response.json(body, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

import { buildPagesSitemapXml, sitemapResponseHeaders } from "@/lib/seo/sitemapXml";

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(buildPagesSitemapXml(), { headers: sitemapResponseHeaders });
}

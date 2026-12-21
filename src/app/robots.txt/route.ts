import { getCrawlFiles } from "@/lib/getSiteContent";
import { defaultRobotsTxt } from "@/lib/seo/robotsTxt";

export const dynamic = "force-dynamic";

export function GET() {
  const override = getCrawlFiles().robotsTxt.trim();
  const body = override || defaultRobotsTxt();
  return new Response(body.endsWith("\n") ? body : `${body}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

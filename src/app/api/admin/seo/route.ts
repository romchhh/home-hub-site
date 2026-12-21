import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  getAnalyticsSettingsStored,
  getCrawlFilesStored,
  getSeoPagesStored,
  setAnalyticsSettingsStored,
  setCrawlFilesStored,
  setSeoPagesStored,
} from "@/lib/admin/queries";
import {
  mergeAnalyticsSettings,
  mergeCrawlFiles,
  mergeSeoPages,
  type AnalyticsSettingsStored,
  type CrawlFilesStored,
  type SeoPagesStored,
} from "@/lib/siteContent";

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  return NextResponse.json({
    analytics: getAnalyticsSettingsStored(),
    seo_pages: getSeoPagesStored(),
    crawl_files: getCrawlFilesStored(),
  });
}

export async function PATCH(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    if (body.analytics !== undefined) {
      setAnalyticsSettingsStored(
        mergeAnalyticsSettings(body.analytics as Partial<AnalyticsSettingsStored>),
      );
    }
    if (body.seo_pages !== undefined) {
      setSeoPagesStored(mergeSeoPages(body.seo_pages as SeoPagesStored));
    }
    if (body.crawl_files !== undefined) {
      setCrawlFilesStored(mergeCrawlFiles(body.crawl_files as Partial<CrawlFilesStored>));
    }
    return NextResponse.json({
      analytics: getAnalyticsSettingsStored(),
      seo_pages: getSeoPagesStored(),
      crawl_files: getCrawlFilesStored(),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to save" },
      { status: 500 },
    );
  }
}

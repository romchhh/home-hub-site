import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  getCampaignsStored,
  getHomepageContentStored,
  setCampaignsStored,
  setHomepageContentStored,
} from "@/lib/admin/queries";
import {
  mergeHomepageContentStored,
  normalizeCampaigns,
  type CampaignBannerStored,
  type HomepageContentStored,
} from "@/lib/siteContent";

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  return NextResponse.json({
    homepage: getHomepageContentStored(),
    campaigns: getCampaignsStored(),
  });
}

export async function PATCH(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    if (body.homepage !== undefined) {
      setHomepageContentStored(
        mergeHomepageContentStored(body.homepage as Partial<HomepageContentStored>),
      );
    }
    if (body.campaigns !== undefined) {
      setCampaignsStored(normalizeCampaigns(body.campaigns as CampaignBannerStored[]));
    }
    return NextResponse.json({
      homepage: getHomepageContentStored(),
      campaigns: getCampaignsStored(),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to save" },
      { status: 500 },
    );
  }
}

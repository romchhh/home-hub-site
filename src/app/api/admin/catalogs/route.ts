import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getPdfCatalogsStored, setPdfCatalogsStored } from "@/lib/admin/queries";

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  return NextResponse.json({ catalogs: getPdfCatalogsStored() });
}

export async function PUT(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    return NextResponse.json({ catalogs: setPdfCatalogsStored(body.catalogs) });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to save" },
      { status: 400 },
    );
  }
}

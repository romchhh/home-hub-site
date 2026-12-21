import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  deleteCategory,
  getCategory,
  updateCategory,
} from "@/lib/admin/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  if (!getCategory(Number(id))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const body = await request.json();
    updateCategory(Number(id), {
      slug: body.slug,
      name_sv: body.name_sv,
      name_en: body.name_en,
      priority: body.priority !== undefined ? Number(body.priority) : undefined,
      description_sv: body.description_sv,
      description_en: body.description_en,
      extra_sv: body.extra_sv,
      extra_en: body.extra_en,
      h1_sv: body.h1_sv,
      h1_en: body.h1_en,
      meta_title_sv: body.meta_title_sv,
      meta_title_en: body.meta_title_en,
      meta_description_sv: body.meta_description_sv,
      meta_description_en: body.meta_description_en,
      meta_keywords_sv: body.meta_keywords_sv,
      meta_keywords_en: body.meta_keywords_en,
      og_image: body.og_image,
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to update" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  try {
    deleteCategory(Number(id));
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to delete" },
      { status: 400 },
    );
  }
}

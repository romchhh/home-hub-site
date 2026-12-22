import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { isOrderStatus } from "@/lib/orderTypes";
import { updateStoredOrderStatus } from "@/lib/orderStore";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  try {
    const body = (await request.json()) as { status?: string };
    const status = String(body.status || "");
    if (!isOrderStatus(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const updated = updateStoredOrderStatus(Number(id), status);
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update order" },
      { status: 500 },
    );
  }
}

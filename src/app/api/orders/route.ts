import { NextRequest, NextResponse } from "next/server";
import { placeOrder, type PlaceOrderInput } from "@/lib/placeOrder";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PlaceOrderInput;
    const result = placeOrder(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(
      {
        ok: true,
        orderNumber: result.order.orderNumber,
        totalSek: result.order.totalSek,
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to place order" },
      { status: 500 },
    );
  }
}

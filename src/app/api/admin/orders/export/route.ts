import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { listStoredOrders } from "@/lib/orderStore";

function csvEscape(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  const orders = listStoredOrders();
  const header = [
    "order_number",
    "created_at",
    "status",
    "customer_name",
    "email",
    "phone",
    "street",
    "postal_code",
    "city",
    "company_name",
    "org_nr",
    "payment_method",
    "delivery_method",
    "delivery_label",
    "delivery_price_sek",
    "subtotal_sek",
    "vat_sek",
    "total_sek",
    "items",
  ];
  const lines = [
    header.join(","),
    ...orders.map((order) =>
      [
        order.orderNumber,
        order.createdAt,
        order.status,
        order.customer.name,
        order.customer.email,
        order.customer.phone,
        order.customer.street,
        order.customer.postalCode,
        order.customer.city,
        order.customer.companyName,
        order.customer.orgNr,
        "Faktura",
        order.deliveryMethod,
        order.deliveryLabel,
        order.deliveryPriceConfirmed ? order.deliveryPriceSek ?? 0 : "",
        order.subtotalSek,
        order.vatSek,
        order.totalSek,
        order.items.map((item) => `${item.slug} x${item.quantity}`).join("; "),
      ]
        .map(csvEscape)
        .join(","),
    ),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="orders.csv"',
    },
  });
}

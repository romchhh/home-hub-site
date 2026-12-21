export type ProductAvailability = "in_stock" | "preorder" | "out_of_stock";

export const DEFAULT_PRODUCT_AVAILABILITY: ProductAvailability = "in_stock";

export function normalizeAvailability(value: unknown): ProductAvailability {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "preorder" || raw === "pre_order") return "preorder";
  if (raw === "out_of_stock" || raw === "outofstock") return "out_of_stock";
  return "in_stock";
}

export function schemaAvailability(value: ProductAvailability): string {
  if (value === "preorder") return "https://schema.org/PreOrder";
  if (value === "out_of_stock") return "https://schema.org/OutOfStock";
  return "https://schema.org/InStock";
}

export function merchantAvailability(value: ProductAvailability): string {
  if (value === "preorder") return "preorder";
  if (value === "out_of_stock") return "out_of_stock";
  return "in_stock";
}

export function madeToOrderLabel(locale: "sv" | "en"): string {
  return locale === "sv"
    ? "Tillverkas på beställning – leveranstid bekräftas i offert vid beställning."
    : "Made to order – delivery time is confirmed in the quote upon ordering.";
}

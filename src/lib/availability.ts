import { leadTimeLabel } from "@/lib/leadTime";

export type ProductAvailability = "in_stock" | "backorder" | "preorder" | "out_of_stock";

/** Doors and floors are made to order unless someone marks a product as in stock. */
export const DEFAULT_PRODUCT_AVAILABILITY: ProductAvailability = "backorder";

export function normalizeAvailability(value: unknown): ProductAvailability {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "in_stock" || raw === "instock") return "in_stock";
  if (raw === "preorder" || raw === "pre_order") return "preorder";
  if (raw === "out_of_stock" || raw === "outofstock") return "out_of_stock";
  return DEFAULT_PRODUCT_AVAILABILITY;
}

export function schemaAvailability(value: ProductAvailability): string {
  if (value === "in_stock") return "https://schema.org/InStock";
  if (value === "preorder") return "https://schema.org/PreOrder";
  if (value === "out_of_stock") return "https://schema.org/OutOfStock";
  return "https://schema.org/BackOrder";
}

/** Google needs an expected date for everything that is not ready to ship. */
export function needsAvailabilityDate(value: ProductAvailability): boolean {
  return value === "backorder" || value === "preorder";
}

export function availabilityLabel(value: ProductAvailability, locale: "sv" | "en"): string {
  if (value === "in_stock") return locale === "sv" ? "Finns i lager." : "In stock.";
  if (value === "out_of_stock") {
    return locale === "sv" ? "Tillfälligt slut." : "Temporarily out of stock.";
  }
  return leadTimeLabel(locale);
}

export type CartItem = {
  slug: string;
  name: string;
  image: string;
  priceSek: number;
  quantity: number;
  category?: string;
};

const STORAGE_KEY = "homehub-cart";
const MAX_QTY = 99;

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.round(quantity)));
}

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CartItem =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as CartItem).slug === "string" &&
          typeof (entry as CartItem).name === "string" &&
          typeof (entry as CartItem).priceSek === "number" &&
          (entry as CartItem).priceSek > 0 &&
          typeof (entry as CartItem).quantity === "number",
      )
      .map((item) => ({
        slug: item.slug,
        name: item.name,
        image: typeof item.image === "string" ? item.image : "",
        priceSek: Math.round(item.priceSek),
        quantity: clampQuantity(item.quantity),
        category: typeof item.category === "string" ? item.category : undefined,
      }));
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function cartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.priceSek * item.quantity, 0);
}

export const CART_STORAGE_KEY = STORAGE_KEY;

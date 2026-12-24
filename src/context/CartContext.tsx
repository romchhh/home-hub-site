"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  CART_STORAGE_KEY,
  cartItemCount,
  cartSubtotal,
  clampQuantity,
  readCart,
  writeCart,
  type CartItem,
} from "@/lib/cartStorage";

type AddCartItem = Omit<CartItem, "quantity"> & { quantity?: number };

type CartContextValue = {
  /** False until the saved cart has been read; an empty `items` means nothing before that. */
  ready: boolean;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  cartEnabled: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: AddCartItem) => void;
  setQuantity: (slug: string, quantity: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const EMPTY: CartItem[] = [];
let cachedItems: CartItem[] = EMPTY;
let cachedRaw: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function getClientSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(CART_STORAGE_KEY);
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = readCart();
  return cachedItems;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      cachedRaw = null;
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

const subscribeNever = () => () => {};

function commitItems(next: CartItem[]) {
  writeCart(next);
  cachedRaw = JSON.stringify(next);
  cachedItems = next;
  emit();
}

export function CartProvider({
  children,
  cartEnabled,
}: {
  children: ReactNode;
  cartEnabled: boolean;
}) {
  const items = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const addItem = useCallback((item: AddCartItem) => {
    if (item.priceSek <= 0) return;
    const prev = getClientSnapshot();
    const existing = prev.find((entry) => entry.slug === item.slug);
    const quantity = clampQuantity((existing?.quantity ?? 0) + (item.quantity ?? 1));
    const nextItem: CartItem = {
      slug: item.slug,
      name: item.name,
      image: item.image,
      priceSek: item.priceSek,
      quantity,
      category: item.category,
    };
    const next = existing
      ? prev.map((entry) => (entry.slug === item.slug ? nextItem : entry))
      : [...prev, nextItem];
    commitItems(next);
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    const prev = getClientSnapshot();
    if (quantity <= 0) {
      commitItems(prev.filter((item) => item.slug !== slug));
      return;
    }
    commitItems(
      prev.map((item) =>
        item.slug === slug ? { ...item, quantity: clampQuantity(quantity) } : item,
      ),
    );
  }, []);

  const removeItem = useCallback((slug: string) => {
    commitItems(getClientSnapshot().filter((item) => item.slug !== slug));
  }, []);

  const clearCart = useCallback(() => commitItems([]), []);

  const value = useMemo(
    () => ({
      ready,
      items,
      itemCount: cartItemCount(items),
      subtotal: cartSubtotal(items),
      cartEnabled,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [ready, items, cartEnabled, drawerOpen, addItem, setQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

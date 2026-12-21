"use client";

import Link from "next/link";
import type { Dictionary } from "@/dictionaries";
import { useCart } from "@/context/CartContext";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { localePath, type Locale } from "@/lib/i18n";
import { commercePath } from "@/lib/routes";
import { CartLines } from "./CartLines";

export function CartDrawer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { cartEnabled, drawerOpen, closeDrawer, items } = useCart();
  useLockBodyScroll(drawerOpen && cartEnabled);

  if (!cartEnabled) return null;

  return (
    <>
      {drawerOpen ? (
        <button
          type="button"
          className="cart-drawer-backdrop"
          aria-label={dict.cart.close}
          onClick={closeDrawer}
        />
      ) : null}
      <aside
        className={`cart-drawer ${drawerOpen ? "cart-drawer--open" : ""}`}
        aria-hidden={!drawerOpen}
        aria-label={dict.cart.title}
      >
        <div className="cart-drawer-head">
          <h2>{dict.cart.title}</h2>
          <button type="button" onClick={closeDrawer} aria-label={dict.cart.close}>
            ×
          </button>
        </div>
        <div className="cart-drawer-body">
          <CartLines locale={locale} dict={dict} compact />
        </div>
        {items.length > 0 ? (
          <div className="cart-drawer-foot">
            <Link
              href={localePath(locale, commercePath(locale, "checkout"))}
              className="cart-checkout-btn"
              onClick={closeDrawer}
            >
              {dict.cart.checkout}
            </Link>
            <Link
              href={localePath(locale, commercePath(locale, "cart"))}
              className="cart-view-link"
              onClick={closeDrawer}
            >
              {locale === "sv" ? "Visa varukorgen" : "View cart"}
            </Link>
          </div>
        ) : null}
      </aside>
    </>
  );
}

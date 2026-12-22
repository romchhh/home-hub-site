"use client";

import Link from "next/link";
import type { Dictionary } from "@/dictionaries";
import { useCart } from "@/context/CartContext";
import { localePath, type Locale } from "@/lib/i18n";
import { commercePath } from "@/lib/routes";
import { CartLines } from "./CartLines";

export function CartPageClient({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { cartEnabled, items } = useCart();

  if (!cartEnabled) {
    return <p className="cart-unavailable">{dict.cart.unavailable}</p>;
  }

  return (
    <div className="cart-page">
      <CartLines locale={locale} dict={dict} />
      {items.length > 0 ? (
        <div className="cart-page-actions">
          <Link
            href={localePath(locale, commercePath(locale, "checkout"))}
            className="cart-checkout-btn"
          >
            {dict.cart.checkout}
          </Link>
          <Link href={localePath(locale, "/catalog")} className="cart-view-link">
            {dict.cart.continue}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import type { Dictionary } from "@/dictionaries";
import { useCart } from "@/context/CartContext";

function CartIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden fill="none">
      <path
        d="M4.5 6.25h1.7l1.35 9.1a1.5 1.5 0 0 0 1.48 1.28h7.72a1.5 1.5 0 0 0 1.47-1.2l1.18-5.68H7.05"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="19.15" r="1.15" fill="currentColor" />
      <circle cx="16.4" cy="19.15" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function CartNavButton({ dict }: { dict: Dictionary }) {
  const { itemCount, cartEnabled, openDrawer } = useCart();
  if (!cartEnabled) return null;

  const ariaLabel =
    itemCount > 0 ? `${dict.nav.openCart} (${itemCount})` : dict.nav.openCartEmpty;

  return (
    <button
      type="button"
      className={`icon-btn icon-btn--sm header-cart-btn ${itemCount > 0 ? "header-cart-btn--active" : ""}`}
      aria-label={ariaLabel}
      onClick={openDrawer}
    >
      <CartIcon />
      {itemCount > 0 ? <span className="header-cart-badge">{itemCount}</span> : null}
    </button>
  );
}

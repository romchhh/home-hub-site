"use client";

import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/dictionaries";
import { useCart } from "@/context/CartContext";
import { formatDoorPrice } from "@/lib/formatPrice";
import { localePath, type Locale } from "@/lib/i18n";
import { DepositRows } from "./DepositRows";
import { mediaUrl } from "@/lib/mediaUrl";
import { vatFromInclusive } from "@/lib/vat";

export function CartLines({
  locale,
  dict,
  compact = false,
}: {
  locale: Locale;
  dict: Dictionary;
  compact?: boolean;
}) {
  const { ready, items, setQuantity, removeItem, subtotal } = useCart();
  const vat = vatFromInclusive(subtotal);

  if (!ready) return <p className="cart-loading">{dict.cart.loading}</p>;

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <p>{dict.cart.empty}</p>
        <Link href={localePath(locale, "/catalog")} className="cart-browse">
          {dict.cart.browse}
        </Link>
      </div>
    );
  }

  return (
    <div className={`cart-lines ${compact ? "cart-lines--compact" : ""}`}>
      <ul className="cart-line-list">
        {items.map((item) => (
          <li key={item.slug} className="cart-line">
            <Link href={localePath(locale, `/catalog/${item.slug}`)} className="cart-line-image">
              {item.image ? (
                <Image
                  src={mediaUrl(item.image)}
                  alt={item.name}
                  width={88}
                  height={88}
                />
              ) : null}
            </Link>
            <div className="cart-line-body">
              <Link href={localePath(locale, `/catalog/${item.slug}`)} className="cart-line-title">
                {item.name}
              </Link>
              <p className="cart-line-price">
                {formatDoorPrice(locale, item.priceSek, {
                  perSqm: item.category === "flooring",
                })}{" "}
                <span>{dict.cart.vatIncl}</span>
              </p>
              <div className="cart-line-qty">
                <button
                  type="button"
                  aria-label={`${dict.cart.quantity} −`}
                  onClick={() => setQuantity(item.slug, item.quantity - 1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`${dict.cart.quantity} +`}
                  onClick={() => setQuantity(item.slug, item.quantity + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="cart-line-remove"
                  onClick={() => removeItem(item.slug)}
                >
                  {dict.cart.remove}
                </button>
              </div>
            </div>
            <p className="cart-line-total">
              {formatDoorPrice(locale, item.priceSek * item.quantity)}
            </p>
          </li>
        ))}
      </ul>
      <dl className="cart-totals">
        <div>
          <dt>{dict.cart.subtotal}</dt>
          <dd>
            {formatDoorPrice(locale, subtotal)} {dict.cart.vatIncl}
          </dd>
        </div>
        <div>
          <dt>{dict.cart.vat}</dt>
          <dd>{formatDoorPrice(locale, vat)}</dd>
        </div>
        {compact ? null : <DepositRows locale={locale} totalSek={subtotal} />}
      </dl>
    </div>
  );
}

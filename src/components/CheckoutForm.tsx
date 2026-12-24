"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { DepositRows } from "@/components/DepositRows";
import { depositTexts } from "@/lib/deposit";
import type { Dictionary } from "@/dictionaries";
import { deliveryForPostalCode, type PublicDeliveryOption } from "@/lib/checkoutSettings";
import { formatDoorPrice } from "@/lib/formatPrice";
import { trackMetaPurchase } from "@/lib/metaPixel";
import { localePath, type Locale } from "@/lib/i18n";
import { mediaUrl } from "@/lib/mediaUrl";
import { commercePath, orderConfirmationPath } from "@/lib/routes";
import { vatFromInclusive } from "@/lib/vat";

type CheckoutFormProps = {
  locale: Locale;
  dict: Dictionary;
  cartEnabled: boolean;
  deliveryOptions: PublicDeliveryOption[];
  invoiceNote: string;
  leadTimeNote: string;
  /** Products that need no production time. */
  inStockSlugs: string[];
};

export function CheckoutForm({
  locale,
  dict,
  cartEnabled,
  deliveryOptions,
  invoiceNote,
  leadTimeNote,
  inStockSlugs,
}: CheckoutFormProps) {
  const router = useRouter();
  const { ready, items, subtotal, clearCart } = useCart();
  const c = dict.checkout;
  const defaultMethod =
    deliveryOptions.find((option) => option.id === "pickup")?.id ??
    deliveryOptions[0]?.id ??
    "pickup";
  const [deliveryMethod, setDeliveryMethod] = useState(defaultMethod);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    street: "",
    postalCode: "",
    city: "",
    companyName: "",
    orgNr: "",
    note: "",
  });

  // Until a postal code is typed the Stockholm price is shown; the note explains the area.
  const options = form.postalCode.trim()
    ? deliveryOptions.map((option) => deliveryForPostalCode(option, form.postalCode))
    : deliveryOptions;
  const selected = options.find((option) => option.id === deliveryMethod);
  const shippingSek = selected?.priceConfirmed ? selected.priceSek ?? 0 : 0;
  const total = subtotal + shippingSek;
  const vat = vatFromInclusive(total);

  const shippingLabel = useMemo(() => {
    if (!selected) return "—";
    if (!selected.priceConfirmed) return c.deliveryPending;
    return formatDoorPrice(locale, selected.priceSek ?? 0);
  }, [c.deliveryPending, locale, selected]);

  const madeToOrder = items.some((item) => !inStockSlugs.includes(item.slug));

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!acceptTerms) {
      setError(c.error);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          items: items.map((item) => ({ slug: item.slug, quantity: item.quantity })),
          customer: form,
          deliveryMethod,
          paymentMethod: "invoice",
          acceptTerms,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        orderNumber?: string;
        totalSek?: number;
      };
      if (!res.ok || !data.orderNumber) {
        setError(data.error || c.error);
        return;
      }
      trackMetaPurchase(items, data.totalSek ?? subtotal, data.orderNumber);
      setPlaced(true);
      clearCart();
      router.push(localePath(locale, orderConfirmationPath(locale, data.orderNumber)));
    } catch {
      setError(c.error);
    } finally {
      setSubmitting(false);
    }
  }

  if (!cartEnabled) {
    return <p className="cart-unavailable">{dict.cart.unavailable}</p>;
  }

  if (placed) return <p className="cart-loading" role="status">{c.submitting}</p>;
  if (!ready) return <p className="cart-loading">{dict.cart.loading}</p>;

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <p>{c.empty}</p>
        <Link href={localePath(locale, "/catalog")} className="cart-browse">
          {dict.cart.browse}
        </Link>
      </div>
    );
  }

  return (
    <form className="checkout-layout" onSubmit={onSubmit}>
      <div className="checkout-main">
        <section className="checkout-card">
          <h2>{c.customer}</h2>
          <div className="checkout-grid">
            <label>
              {c.name}
              <input required value={form.name} onChange={(e) => update("name", e.target.value)} />
            </label>
            <label>
              {c.email}
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </label>
            <label>
              {c.phone}
              <input required value={form.phone} onChange={(e) => update("phone", e.target.value)} />
            </label>
            <label>
              {c.street}
              <input required value={form.street} onChange={(e) => update("street", e.target.value)} />
            </label>
            <label>
              {c.postalCode}
              <input
                required
                value={form.postalCode}
                onChange={(e) => update("postalCode", e.target.value)}
              />
            </label>
            <label>
              {c.city}
              <input required value={form.city} onChange={(e) => update("city", e.target.value)} />
            </label>
            <label>
              {c.company}
              <input value={form.companyName} onChange={(e) => update("companyName", e.target.value)} />
            </label>
            <label>
              {c.orgNr}
              <input value={form.orgNr} onChange={(e) => update("orgNr", e.target.value)} />
            </label>
            <label className="checkout-grid-full">
              {c.note}
              <textarea
                rows={3}
                value={form.note}
                onChange={(e) => update("note", e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="checkout-card">
          <h2>{c.delivery}</h2>
          <div className="checkout-options">
            {options.map((option) => (
              <label key={option.id} className="checkout-option">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === option.id}
                  onChange={() => setDeliveryMethod(option.id)}
                />
                <span>
                  <strong>{option.label}</strong>
                  <em>
                    {option.priceConfirmed
                      ? formatDoorPrice(locale, option.priceSek ?? 0)
                      : c.deliveryPending}
                  </em>
                  {option.note ? <small>{option.note}</small> : null}
                </span>
              </label>
            ))}
          </div>
          {madeToOrder ? <p className="checkout-lead-time">{leadTimeNote}</p> : null}
        </section>

        <section className="checkout-card">
          <h2>{c.payment}</h2>
          <label className="checkout-option">
            <input type="radio" name="payment" checked readOnly />
            <span>
              <strong>{c.invoice}</strong>
              <small>{invoiceNote}</small>
            </span>
          </label>
        </section>

        <label className="checkout-terms">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            required
          />
          <span>
            {c.termsPrefix}{" "}
            <Link href={localePath(locale, commercePath(locale, "terms"))}>{c.termsLink}</Link>{" "}
            {c.and}{" "}
            <Link href={localePath(locale, commercePath(locale, "privacy"))}>{c.privacyLink}</Link>.
          </span>
        </label>

        {error ? (
          <p className="checkout-error" role="alert">
            {error}
          </p>
        ) : null}

        <button type="submit" className="cart-checkout-btn" disabled={submitting}>
          {submitting ? c.submitting : c.submit}
        </button>
      </div>

      <aside className="checkout-summary">
        <h2>{c.summary}</h2>
        <ul>
          {items.map((item) => (
            <li key={item.slug}>
              {item.image ? (
                <Image src={mediaUrl(item.image)} alt="" width={64} height={64} />
              ) : null}
              <div>
                <strong>{item.name}</strong>
                <span>
                  {item.quantity} × {formatDoorPrice(locale, item.priceSek)}
                </span>
              </div>
              <em>{formatDoorPrice(locale, item.priceSek * item.quantity)}</em>
            </li>
          ))}
        </ul>
        <dl>
          <div>
            <dt>{c.subtotal}</dt>
            <dd>
              {formatDoorPrice(locale, subtotal)} {c.vatIncl}
            </dd>
          </div>
          <div>
            <dt>{c.vat}</dt>
            <dd>{formatDoorPrice(locale, vat)}</dd>
          </div>
          <div>
            <dt>{c.shipping}</dt>
            <dd>{shippingLabel}</dd>
          </div>
          <div className="checkout-total">
            <dt>{c.total}</dt>
            <dd>
              {formatDoorPrice(locale, total)} {c.vatIncl}
            </dd>
          </div>
          <DepositRows locale={locale} totalSek={total} />
        </dl>
        {selected && !selected.priceConfirmed ? (
          <p className="checkout-lead-time">{depositTexts(locale).deliveryExtra}</p>
        ) : null}
      </aside>
    </form>
  );
}

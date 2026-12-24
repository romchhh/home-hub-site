import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/dictionaries";
import { formatDoorPrice } from "@/lib/formatPrice";
import { localePath, type Locale } from "@/lib/i18n";
import { mediaUrl } from "@/lib/mediaUrl";
import type { StoredOrder } from "@/lib/orderTypes";

export function OrderConfirmationView({
  locale,
  dict,
  order,
  invoiceNote,
  leadTimeNote,
}: {
  locale: Locale;
  dict: Dictionary;
  order: StoredOrder;
  invoiceNote: string;
  leadTimeNote: string | null;
}) {
  const t = dict.orderConfirmation;
  return (
    <div className="order-confirm">
      <p className="order-confirm-number">
        {t.orderNumber}: <strong>{order.orderNumber}</strong>
      </p>
      <section>
        <h2>{t.items}</h2>
        <ul className="order-confirm-items">
          {order.items.map((item) => (
            <li key={item.slug}>
              {item.image ? (
                <Image src={mediaUrl(item.image)} alt="" width={72} height={72} />
              ) : null}
              <div>
                <strong>{item.name}</strong>
                <span>
                  {item.quantity} × {formatDoorPrice(locale, item.unitPriceSek)}
                </span>
              </div>
              <em>{formatDoorPrice(locale, item.lineTotalSek)}</em>
            </li>
          ))}
        </ul>
      </section>
      <dl className="cart-totals">
        <div>
          <dt>{t.subtotal}</dt>
          <dd>
            {formatDoorPrice(locale, order.subtotalSek)} {t.vatIncl}
          </dd>
        </div>
        <div>
          <dt>{t.vat}</dt>
          <dd>{formatDoorPrice(locale, order.vatSek)}</dd>
        </div>
        <div>
          <dt>{t.shipping}</dt>
          <dd>
            {order.deliveryPriceConfirmed
              ? formatDoorPrice(locale, order.deliveryPriceSek ?? 0)
              : dict.checkout.deliveryPending}
          </dd>
        </div>
        <div>
          <dt>{t.total}</dt>
          <dd>
            {formatDoorPrice(locale, order.totalSek)} {t.vatIncl}
          </dd>
        </div>
      </dl>
      {!order.deliveryPriceConfirmed ? <p>{t.pendingDelivery}</p> : null}
      <section>
        <h2>{t.payment}</h2>
        <p>
          {t.invoice}. {invoiceNote}
        </p>
      </section>
      <section>
        <h2>{t.delivery}</h2>
        <p>{order.deliveryLabel}</p>
        {leadTimeNote ? <p className="checkout-lead-time">{leadTimeNote}</p> : null}
      </section>
      <section>
        <h2>{t.customer}</h2>
        <p>
          {order.customer.name}
          <br />
          {order.customer.email} · {order.customer.phone}
          <br />
          {order.customer.street}, {order.customer.postalCode} {order.customer.city}
          {order.customer.companyName ? (
            <>
              <br />
              {order.customer.companyName}
              {order.customer.orgNr ? ` · ${order.customer.orgNr}` : ""}
            </>
          ) : null}
        </p>
      </section>
      <Link href={localePath(locale, "/")} className="cart-view-link">
        {t.backHome}
      </Link>
    </div>
  );
}

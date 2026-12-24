import { CartPageClient } from "@/components/CartPageClient";
import { CheckoutForm } from "@/components/CheckoutForm";
import { OrderConfirmationView } from "@/components/OrderConfirmationView";
import { PageHead } from "@/components/PageHead";
import { getDictionary } from "@/dictionaries";
import { normalizeAvailability } from "@/lib/availability";
import { getModels } from "@/lib/catalog";
import { publicDeliveryOptions } from "@/lib/checkoutSettings";
import { getCheckoutSettings } from "@/lib/getCheckoutSettings";
import { isLocale, type Locale } from "@/lib/i18n";
import { leadTimeLabel } from "@/lib/leadTime";
import { getStoredOrderByNumber } from "@/lib/orderStore";
import { notFound } from "next/navigation";

function inStockSlugs(locale: Locale): string[] {
  return getModels(locale)
    .filter((model) => normalizeAvailability(model.availability) === "in_stock")
    .map((model) => model.slug);
}

/** SQLite stores UTC as "2026-12-24 09:06:00", without a time zone. */
function orderDate(createdAt: string): Date {
  const date = new Date(createdAt.includes("T") ? createdAt : `${createdAt.replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function CartRoutePage({ localeParam }: { localeParam: string }) {
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  return (
    <>
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={dict.cart.title}
        title={dict.cart.title}
        lead={dict.cart.lead}
      />
      <section className="site-section site-section--tight-top">
        <CartPageClient locale={locale} dict={dict} />
      </section>
    </>
  );
}

export function CheckoutRoutePage({ localeParam }: { localeParam: string }) {
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const settings = getCheckoutSettings();
  const deliveryOptions = publicDeliveryOptions(settings, locale);
  const invoiceNote = locale === "sv" ? settings.invoiceNoteSv : settings.invoiceNoteEn;

  return (
    <>
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={dict.checkout.title}
        title={dict.checkout.title}
        lead={dict.checkout.lead}
      />
      <section className="site-section site-section--tight-top">
        <CheckoutForm
          locale={locale}
          dict={dict}
          cartEnabled={settings.cartEnabled}
          deliveryOptions={deliveryOptions}
          invoiceNote={invoiceNote}
          leadTimeNote={leadTimeLabel(locale)}
          inStockSlugs={inStockSlugs(locale)}
        />
      </section>
    </>
  );
}

export function OrderConfirmationRoutePage({
  localeParam,
  orderNumber,
}: {
  localeParam: string;
  orderNumber: string;
}) {
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const order = getStoredOrderByNumber(decodeURIComponent(orderNumber));
  const settings = getCheckoutSettings();
  const invoiceNote = locale === "sv" ? settings.invoiceNoteSv : settings.invoiceNoteEn;
  if (!order) {
    return (
      <>
        <PageHead
          locale={locale}
          homeLabel={dict.nav.home}
          breadcrumb={dict.orderConfirmation.title}
          title={dict.orderConfirmation.notFound}
        />
      </>
    );
  }

  const inStock = inStockSlugs(locale);
  return (
    <>
      <PageHead
        locale={locale}
        homeLabel={dict.nav.home}
        breadcrumb={dict.orderConfirmation.title}
        title={dict.orderConfirmation.title}
        lead={dict.orderConfirmation.lead}
      />
      <section className="site-section site-section--tight-top">
        <OrderConfirmationView
          locale={locale}
          dict={dict}
          order={order}
          invoiceNote={invoiceNote}
          leadTimeNote={
            order.items.some((item) => !inStock.includes(item.slug))
              ? leadTimeLabel(locale, orderDate(order.createdAt))
              : null
          }
        />
      </section>
    </>
  );
}

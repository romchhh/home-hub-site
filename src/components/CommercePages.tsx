import { CartPageClient } from "@/components/CartPageClient";
import { CheckoutForm } from "@/components/CheckoutForm";
import { OrderConfirmationView } from "@/components/OrderConfirmationView";
import { PageHead } from "@/components/PageHead";
import { getDictionary } from "@/dictionaries";
import { publicDeliveryOptions } from "@/lib/checkoutSettings";
import { getCheckoutSettings } from "@/lib/getCheckoutSettings";
import { isLocale, type Locale } from "@/lib/i18n";
import { getStoredOrderByNumber } from "@/lib/orderStore";
import { notFound } from "next/navigation";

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
        />
      </section>
    </>
  );
}

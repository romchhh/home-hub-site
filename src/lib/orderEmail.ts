import { depositTexts, splitDeposit } from "@/lib/deposit";
import { formatDoorPrice } from "@/lib/formatPrice";
import type { Locale } from "@/lib/i18n";
import type { StoredOrder } from "@/lib/orderTypes";

export type OrderEmail = { subject: string; text: string; html: string };

function toHtml(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  return `<div style="font-family:ui-sans-serif,system-ui,sans-serif;font-size:15px;line-height:1.55;white-space:pre-wrap">${escaped}</div>`;
}

function orderLines(order: StoredOrder, locale: Locale): string[] {
  const sv = locale === "sv";
  const price = (sek: number) => formatDoorPrice(locale, sek);
  const deposit = depositTexts(locale);
  const { now, rest } = splitDeposit(order.totalSek);
  const delivery =
    order.deliveryPriceConfirmed && order.deliveryPriceSek !== null
      ? price(order.deliveryPriceSek)
      : sv
        ? "pris bekräftas separat"
        : "price to be confirmed";
  return [
    ...order.items.map(
      (item) => `${item.quantity} × ${item.name} – ${price(item.lineTotalSek)}`,
    ),
    "",
    `${sv ? "Leverans / upphämtning" : "Delivery / pickup"}: ${order.deliveryLabel} (${delivery})`,
    `${sv ? "Totalt inkl. moms" : "Total incl. VAT"}: ${price(order.totalSek)}`,
    `${sv ? "Varav moms 25 %" : "Of which 25% VAT"}: ${price(order.vatSek)}`,
    "",
    `${deposit.nowLabel}: ${price(now)}`,
    `${deposit.restLabel}: ${price(rest)} – ${deposit.restWhen}`,
    ...(order.deliveryPriceConfirmed ? [] : [deposit.deliveryExtra]),
  ];
}

/** Notification to the showroom. Always Swedish. */
export function buildShopOrderEmail(order: StoredOrder, adminUrl: string): OrderEmail {
  const c = order.customer;
  const text = [
    `Ny beställning ${order.orderNumber}`,
    "",
    ...orderLines(order, "sv"),
    "",
    `Namn: ${c.name}`,
    `Telefon: ${c.phone}`,
    `E-post: ${c.email}`,
    `Adress: ${c.street}, ${c.postalCode} ${c.city}`,
    ...(c.companyName ? [`Företag: ${c.companyName}`] : []),
    ...(c.orgNr ? [`Org.nr: ${c.orgNr}`] : []),
    `Språk: ${order.locale === "en" ? "engelska" : "svenska"}`,
    ...(c.note ? ["", "Meddelande:", c.note] : []),
    "",
    `Öppna i admin: ${adminUrl}`,
  ].join("\n");
  return { subject: `Ny beställning ${order.orderNumber}`, text, html: toHtml(text) };
}

/**
 * Receipt to the customer. Contains no free text from the form, because anyone
 * can type any address there and the shop must not relay their words.
 */
export function buildCustomerOrderEmail(order: StoredOrder, replyTo: string): OrderEmail {
  const locale: Locale = order.locale === "en" ? "en" : "sv";
  const sv = locale === "sv";
  const text = [
    sv ? "Hej!" : "Hello,",
    "",
    sv
      ? `Tack för din beställning hos Home Hub. Vi har tagit emot den med ordernummer ${order.orderNumber}.`
      : `Thank you for your order with Home Hub. We have received it with order number ${order.orderNumber}.`,
    "",
    ...orderLines(order, locale),
    "",
    sv
      ? "Vi går igenom beställningen och kontaktar dig med orderbekräftelse. Beräknad leveranstid är 6–10 veckor från orderbekräftelsen."
      : "We will review the order and contact you with an order confirmation. The estimated delivery time is 6–10 weeks from the order confirmation.",
    "",
    depositTexts(locale).confirmation,
    "",
    sv
      ? `Har du frågor eller stämmer något inte? Svara på det här mejlet eller skriv till ${replyTo}.`
      : `Questions, or is something wrong? Reply to this email or write to ${replyTo}.`,
    "",
    sv ? "Vänliga hälsningar," : "Kind regards,",
    "Home Hub",
    "Fredensvägen 4C, Sundbyberg",
  ].join("\n");
  return {
    subject: sv
      ? `Vi har tagit emot din beställning ${order.orderNumber}`
      : `We have received your order ${order.orderNumber}`,
    text,
    html: toHtml(text),
  };
}

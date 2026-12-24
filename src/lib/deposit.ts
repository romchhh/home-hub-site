import type { Locale } from "@/lib/i18n";

/** When the second half is paid. The only place to change it. */
export type BalanceDue = "before_delivery" | "on_delivery";
export const BALANCE_DUE: BalanceDue = "before_delivery";

const DUE: Record<BalanceDue, Record<Locale, string>> = {
  before_delivery: { sv: "innan leverans", en: "before delivery" },
  on_delivery: { sv: "vid leverans eller upphämtning", en: "upon delivery or pickup" },
};

/** Whole kronor; the two parts always add up to the total. */
export function splitDeposit(totalSek: number): { now: number; rest: number } {
  const now = Math.round(totalSek / 2);
  return { now, rest: totalSek - now };
}

export function depositTexts(locale: Locale, due: BalanceDue = BALANCE_DUE) {
  const when = DUE[due][locale];
  return locale === "sv"
    ? {
        product: `50 % betalas i samband med beställningen – annars påbörjas inte ordern. Resterande 50 % betalas ${when}.`,
        checkoutLead: `Fyll i dina uppgifter och slutför beställningen. Du betalar 50 % nu och resten ${when}.`,
        invoiceNote: `Vi skickar en faktura på 50 % via e-post. Beställningen påbörjas när betalningen har kommit in. Resterande 50 % betalas ${when}.`,
        confirmation: `Vi skickar en faktura på 50 % av orderbeloppet nu – ordern sätts igång när betalningen kommit in. Resterande 50 % betalas ${when}.`,
        terms: `50 % av orderbeloppet betalas i samband med beställningen (faktura skickas via e-post efter orderbekräftelse). Beställningen påbörjas inte förrän första betalningen är genomförd. Resterande 50 % betalas ${when}.`,
        nowLabel: "Att betala nu (50 %)",
        restLabel: "Resterande (50 %)",
        restWhen: `betalas ${when}`,
        deliveryExtra: "Leveranskostnaden tillkommer och bekräftas separat.",
      }
    : {
        product: `50% is paid when you place the order – otherwise the order isn't started. The remaining 50% is paid ${when}.`,
        checkoutLead: `Enter your details and place the order. You pay 50% now and the rest ${when}.`,
        invoiceNote: `We send an invoice for 50% by email. The order is started once the payment has been received. The remaining 50% is paid ${when}.`,
        confirmation: `We'll send an invoice for 50% of the order amount now – production starts once payment is received. The remaining 50% is paid ${when}.`,
        terms: `50% of the order amount is paid when placing the order (invoice sent by email after order confirmation). The order is not started until the first payment is received. The remaining 50% is paid ${when}.`,
        nowLabel: "To pay now (50%)",
        restLabel: "Remaining (50%)",
        restWhen: `paid ${when}`,
        deliveryExtra: "The delivery cost is added and confirmed separately.",
      };
}

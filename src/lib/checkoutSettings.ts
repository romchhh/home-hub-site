import { depositTexts } from "@/lib/deposit";
export type CheckoutSettingsStored = {
  cartEnabled: boolean;
  pickupEnabled: boolean;
  pickupPriceSek: number;
  pickupLabelSv: string;
  pickupLabelEn: string;
  deliveryEnabled: boolean;
  /** Home delivery within Greater Stockholm. null = fee confirmed in order confirmation. */
  deliveryPriceSek: number | null;
  deliveryLabelSv: string;
  deliveryLabelEn: string;
  deliveryNoteSv: string;
  deliveryNoteEn: string;
  invoiceDays: number;
  invoiceNoteSv: string;
  invoiceNoteEn: string;
};

export const defaultCheckoutSettings: CheckoutSettingsStored = {
  cartEnabled: true,
  pickupEnabled: true,
  pickupPriceSek: 0,
  pickupLabelSv: "Upphämtning i showroom – Fredensvägen 4C, Sundbyberg",
  pickupLabelEn: "Showroom pickup – Fredensvägen 4C, Sundbyberg",
  deliveryEnabled: true,
  deliveryPriceSek: 750,
  deliveryLabelSv: "Hemleverans",
  deliveryLabelEn: "Home delivery",
  deliveryNoteSv:
    "Priset gäller Storstockholm (postnummer som börjar på 1). Till övriga Sverige bekräftar vi leveranskostnaden innan leverans.",
  deliveryNoteEn:
    "The price applies to Greater Stockholm (postal codes starting with 1). For the rest of Sweden we confirm the delivery cost before delivery.",
  invoiceDays: 14,
  invoiceNoteSv: depositTexts("sv").invoiceNote,
  invoiceNoteEn: depositTexts("en").invoiceNote,
};

/** Earlier default texts. Settings saved in admin still hold them word for word. */
const OLD_INVOICE_NOTES = [
  "Faktura skickas via e-post efter orderbekräftelse (betalningsvillkor 14 dagar).",
  "The invoice is sent by email after order confirmation (payment terms 14 days).",
];

function invoiceNote(value: unknown, fallback: string): string {
  const text = asText(value, fallback);
  return OLD_INVOICE_NOTES.includes(text) ? fallback : text;
}

function asBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") return value;
  if (value === 1 || value === "1" || value === "true") return true;
  if (value === 0 || value === "0" || value === "false") return false;
  return fallback;
}

function asNonNegInt(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.round(n);
}

function asNullablePrice(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

function asText(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
}

export function mergeCheckoutSettings(
  partial?: Partial<CheckoutSettingsStored> | null,
): CheckoutSettingsStored {
  const base = { ...defaultCheckoutSettings };
  if (!partial) return base;

  return {
    cartEnabled: asBool(partial.cartEnabled, base.cartEnabled),
    pickupEnabled: asBool(partial.pickupEnabled, base.pickupEnabled),
    pickupPriceSek: asNonNegInt(partial.pickupPriceSek, base.pickupPriceSek),
    pickupLabelSv: asText(partial.pickupLabelSv, base.pickupLabelSv),
    pickupLabelEn: asText(partial.pickupLabelEn, base.pickupLabelEn),
    deliveryEnabled: asBool(partial.deliveryEnabled, base.deliveryEnabled),
    deliveryPriceSek:
      partial.deliveryPriceSek === undefined
        ? base.deliveryPriceSek
        : asNullablePrice(partial.deliveryPriceSek),
    deliveryLabelSv: asText(partial.deliveryLabelSv, base.deliveryLabelSv),
    deliveryLabelEn: asText(partial.deliveryLabelEn, base.deliveryLabelEn),
    deliveryNoteSv: asText(partial.deliveryNoteSv, base.deliveryNoteSv),
    deliveryNoteEn: asText(partial.deliveryNoteEn, base.deliveryNoteEn),
    invoiceDays: Math.max(1, asNonNegInt(partial.invoiceDays, base.invoiceDays)),
    invoiceNoteSv: invoiceNote(partial.invoiceNoteSv, base.invoiceNoteSv),
    invoiceNoteEn: invoiceNote(partial.invoiceNoteEn, base.invoiceNoteEn),
  };
}

export type DeliveryMethodId = "pickup" | "delivery";

export type PublicDeliveryOption = {
  id: DeliveryMethodId;
  label: string;
  note: string;
  priceSek: number | null;
  priceConfirmed: boolean;
};

export function publicDeliveryOptions(
  settings: CheckoutSettingsStored,
  locale: "sv" | "en",
): PublicDeliveryOption[] {
  const options: PublicDeliveryOption[] = [];
  if (settings.pickupEnabled) {
    options.push({
      id: "pickup",
      label: locale === "sv" ? settings.pickupLabelSv : settings.pickupLabelEn,
      note: "",
      priceSek: settings.pickupPriceSek,
      priceConfirmed: true,
    });
  }
  if (settings.deliveryEnabled) {
    const price = settings.deliveryPriceSek;
    options.push({
      id: "delivery",
      label: locale === "sv" ? settings.deliveryLabelSv : settings.deliveryLabelEn,
      note: locale === "sv" ? settings.deliveryNoteSv : settings.deliveryNoteEn,
      priceSek: price,
      priceConfirmed: price !== null,
    });
  }
  return options;
}

/** Greater Stockholm: postal codes 100 00–199 99. */
export function isStockholmPostalCode(value: string): boolean {
  return /^(SE-?)?1\d{4}$/i.test(value.replace(/\s/g, ""));
}

/** The fixed home delivery price holds in Stockholm only; elsewhere it is confirmed later. */
export function deliveryForPostalCode(
  option: PublicDeliveryOption,
  postalCode: string,
): PublicDeliveryOption {
  if (option.id !== "delivery" || !option.priceConfirmed) return option;
  if (isStockholmPostalCode(postalCode)) return option;
  return { ...option, priceSek: null, priceConfirmed: false };
}

export function defaultDeliveryMethod(
  options: PublicDeliveryOption[],
): DeliveryMethodId | null {
  if (options.some((o) => o.id === "pickup")) return "pickup";
  return options[0]?.id ?? null;
}

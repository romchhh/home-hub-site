export type CheckoutSettingsStored = {
  cartEnabled: boolean;
  pickupEnabled: boolean;
  pickupPriceSek: number;
  pickupLabelSv: string;
  pickupLabelEn: string;
  deliveryEnabled: boolean;
  /** null = fee confirmed in order confirmation; never invent a shipping price. */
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
  deliveryPriceSek: null,
  deliveryLabelSv: "Hemleverans",
  deliveryLabelEn: "Home delivery",
  deliveryNoteSv:
    "Leveranskostnaden beror på orderns storlek och bekräftas i offert eller orderbekräftelse.",
  deliveryNoteEn:
    "The delivery cost depends on the size of the order and is confirmed in the quote or order confirmation.",
  invoiceDays: 14,
  invoiceNoteSv:
    "Faktura skickas via e-post efter orderbekräftelse (betalningsvillkor 14 dagar).",
  invoiceNoteEn:
    "The invoice is sent by email after order confirmation (payment terms 14 days).",
};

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
    invoiceNoteSv: asText(partial.invoiceNoteSv, base.invoiceNoteSv),
    invoiceNoteEn: asText(partial.invoiceNoteEn, base.invoiceNoteEn),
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

export function defaultDeliveryMethod(
  options: PublicDeliveryOption[],
): DeliveryMethodId | null {
  if (options.some((o) => o.id === "pickup")) return "pickup";
  return options[0]?.id ?? null;
}

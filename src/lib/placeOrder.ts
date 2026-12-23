import "server-only";

import { randomBytes } from "crypto";
import { getModelBySlug } from "@/lib/catalog";
import {
  defaultDeliveryMethod,
  deliveryForPostalCode,
  publicDeliveryOptions,
  type DeliveryMethodId,
} from "@/lib/checkoutSettings";
import { getCheckoutSettings } from "@/lib/getCheckoutSettings";
import { isPricePublished } from "@/lib/formatPrice";
import type { Locale } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n";
import type { OrderItem, StoredOrder } from "@/lib/orderTypes";
import { saveStoredOrder } from "@/lib/orderStore";
import { vatFromInclusive } from "@/lib/vat";

export type PlaceOrderInput = {
  locale?: string;
  items?: { slug?: string; quantity?: number }[];
  customer?: {
    name?: string;
    email?: string;
    phone?: string;
    street?: string;
    postalCode?: string;
    city?: string;
    companyName?: string;
    orgNr?: string;
    note?: string;
  };
  deliveryMethod?: string;
  paymentMethod?: string;
  acceptTerms?: boolean;
};

export type PlaceOrderResult =
  | { ok: true; order: StoredOrder }
  | { ok: false; status: number; error: string };

function clean(value: unknown, max = 200): string {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function makeOrderNumber(): string {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `HH-${stamp}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export function placeOrder(input: PlaceOrderInput): PlaceOrderResult {
  const settings = getCheckoutSettings();
  if (!settings.cartEnabled) {
    return { ok: false, status: 403, error: "Checkout is currently unavailable" };
  }

  const locale: Locale = isLocale(String(input.locale || ""))
    ? (input.locale as Locale)
    : "sv";

  if (input.acceptTerms !== true) {
    return {
      ok: false,
      status: 400,
      error:
        locale === "sv"
          ? "Du måste godkänna köpvillkor och integritetspolicy."
          : "You must accept the terms of purchase and privacy policy.",
    };
  }

  if (input.paymentMethod && input.paymentMethod !== "invoice") {
    return { ok: false, status: 400, error: "Unsupported payment method" };
  }

  const customer = {
    name: clean(input.customer?.name, 120),
    email: clean(input.customer?.email, 160).toLowerCase(),
    phone: clean(input.customer?.phone, 40),
    street: clean(input.customer?.street, 160),
    postalCode: clean(input.customer?.postalCode, 20),
    city: clean(input.customer?.city, 80),
    companyName: clean(input.customer?.companyName, 120),
    orgNr: clean(input.customer?.orgNr, 40),
    note: clean(input.customer?.note, 2000),
  };

  if (!customer.name || !customer.email || !customer.phone) {
    return {
      ok: false,
      status: 400,
      error:
        locale === "sv"
          ? "Namn, e-post och telefon krävs."
          : "Name, email and phone are required.",
    };
  }
  if (!isEmail(customer.email)) {
    return {
      ok: false,
      status: 400,
      error: locale === "sv" ? "Ange en giltig e-postadress." : "Enter a valid email address.",
    };
  }
  if (!customer.street || !customer.postalCode || !customer.city) {
    return {
      ok: false,
      status: 400,
      error:
        locale === "sv"
          ? "Gatuadress, postnummer och ort krävs."
          : "Street address, postal code and city are required.",
    };
  }

  const options = publicDeliveryOptions(settings, locale);
  const requested = clean(input.deliveryMethod, 20) as DeliveryMethodId;
  const fallback = defaultDeliveryMethod(options);
  const deliveryMethod =
    options.some((option) => option.id === requested) ? requested : fallback;
  const chosen = options.find((option) => option.id === deliveryMethod);
  const selected = chosen && deliveryForPostalCode(chosen, customer.postalCode);
  if (!selected) {
    return {
      ok: false,
      status: 400,
      error:
        locale === "sv"
          ? "Välj ett leverans- eller upphämtningssätt."
          : "Choose a delivery or pickup method.",
    };
  }

  const rawItems = Array.isArray(input.items) ? input.items : [];
  if (rawItems.length === 0) {
    return {
      ok: false,
      status: 400,
      error: locale === "sv" ? "Varukorgen är tom." : "The cart is empty.",
    };
  }

  const items: OrderItem[] = [];
  for (const raw of rawItems) {
    const slug = clean(raw.slug, 120);
    const quantity = Math.min(99, Math.max(1, Math.round(Number(raw.quantity) || 0)));
    const model = getModelBySlug(slug, locale);
    if (!model || !isPricePublished(model.priceSek) || model.purchasable === false) {
      return {
        ok: false,
        status: 400,
        error:
          locale === "sv"
            ? "En produkt i varukorgen kan inte beställas."
            : "A product in the cart cannot be ordered.",
      };
    }
    items.push({
      slug: model.slug,
      name: model.name,
      image: model.image,
      quantity,
      unitPriceSek: model.priceSek,
      lineTotalSek: model.priceSek * quantity,
    });
  }

  const subtotalSek = items.reduce((sum, item) => sum + item.lineTotalSek, 0);
  const deliveryPriceSek = selected.priceConfirmed ? selected.priceSek ?? 0 : null;
  const totalSek = subtotalSek + (deliveryPriceSek ?? 0);
  const vatSek = vatFromInclusive(totalSek);

  const order = saveStoredOrder({
    orderNumber: makeOrderNumber(),
    status: "new",
    locale,
    customer,
    paymentMethod: "invoice",
    deliveryMethod: selected.id,
    deliveryLabel: selected.label,
    deliveryPriceSek,
    deliveryPriceConfirmed: selected.priceConfirmed,
    subtotalSek,
    vatSek,
    totalSek,
    items,
  });

  return { ok: true, order };
}

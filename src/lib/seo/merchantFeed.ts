import type { CheckoutSettingsStored } from "@/lib/checkoutSettings";

export const MERCHANT_SHIPPING_COUNTRY = "SE";
export const MERCHANT_SHIPPING_SERVICE = "Hemleverans";

/** The home delivery price from checkout, or null while it is confirmed separately. */
export function merchantShippingPriceSek(settings: CheckoutSettingsStored): number | null {
  return settings.deliveryEnabled ? settings.deliveryPriceSek : null;
}

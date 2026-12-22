import "server-only";

import { getCheckoutSettingsStored } from "@/lib/admin/queries";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import {
  defaultCheckoutSettings,
  mergeCheckoutSettings,
  type CheckoutSettingsStored,
} from "@/lib/checkoutSettings";

export function getCheckoutSettings(): CheckoutSettingsStored {
  if (!isAdminDbEnabled()) return { ...defaultCheckoutSettings };
  try {
    return getCheckoutSettingsStored();
  } catch {
    return mergeCheckoutSettings();
  }
}

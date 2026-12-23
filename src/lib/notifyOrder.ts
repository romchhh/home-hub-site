import "server-only";

import { Resend } from "resend";
import { getResendConfig, parseEmailList } from "@/lib/notifyInquiry";
import {
  buildCustomerOrderEmail,
  buildShopOrderEmail,
  type OrderEmail,
} from "@/lib/orderEmail";
import type { StoredOrder } from "@/lib/orderTypes";
import { getSiteUrl } from "@/lib/site";

const DEFAULT_ORDER_EMAIL = "info@home-hub.se";

function orderRecipients(): string[] {
  const fromEnv = parseEmailList(process.env.ORDER_TO_EMAIL || "");
  return fromEnv.length > 0 ? fromEnv : [DEFAULT_ORDER_EMAIL];
}

/** The order is already saved, so mail problems are logged and never thrown. */
export async function sendOrderEmails(order: StoredOrder): Promise<void> {
  const config = getResendConfig();
  if (!config) {
    console.error(`[orders] ${order.orderNumber}: no email sent, RESEND_API_KEY / EMAIL_FROM missing`);
    return;
  }
  const resend = new Resend(config.apiKey);
  const shop = orderRecipients();

  async function send(label: string, to: string[], replyTo: string, mail: OrderEmail) {
    try {
      const { error } = await resend.emails.send({ from: config!.from, to, replyTo, ...mail });
      if (error) throw new Error(error.message);
    } catch (e) {
      console.error(
        `[orders] ${order.orderNumber}: ${label} email failed:`,
        e instanceof Error ? e.message : e,
      );
    }
  }

  await send(
    "shop",
    shop,
    order.customer.email,
    buildShopOrderEmail(order, `${getSiteUrl()}/admin/orders`),
  );
  await send("customer", [order.customer.email], shop[0], buildCustomerOrderEmail(order, shop[0]));
}

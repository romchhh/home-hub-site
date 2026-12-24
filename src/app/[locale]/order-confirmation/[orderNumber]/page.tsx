import { OrderConfirmationRoutePage } from "@/components/CommercePages";
import { localePath, isLocale } from "@/lib/i18n";
import { orderConfirmationPath } from "@/lib/routes";
import { siteName } from "@/lib/site";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/** Holds a customer's name and address: never for search engines or link previews. */
export const metadata: Metadata = {
  title: { absolute: `Order confirmation | ${siteName}` },
  description: null,
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationEnPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale, orderNumber } = await params;
  if (isLocale(locale) && locale !== "en") {
    redirect(localePath(locale, orderConfirmationPath(locale, orderNumber)));
  }
  return <OrderConfirmationRoutePage localeParam={locale} orderNumber={orderNumber} />;
}

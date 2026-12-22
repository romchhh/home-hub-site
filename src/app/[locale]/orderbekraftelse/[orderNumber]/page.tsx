import { OrderConfirmationRoutePage } from "@/components/CommercePages";
import { localePath, isLocale } from "@/lib/i18n";
import { orderConfirmationPath } from "@/lib/routes";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationSvPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale, orderNumber } = await params;
  if (isLocale(locale) && locale !== "sv") {
    redirect(localePath(locale, orderConfirmationPath(locale, orderNumber)));
  }
  return <OrderConfirmationRoutePage localeParam={locale} orderNumber={orderNumber} />;
}

import { OrderConfirmationRoutePage } from "@/components/CommercePages";
import { localePath, isLocale } from "@/lib/i18n";
import { orderConfirmationPath } from "@/lib/routes";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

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

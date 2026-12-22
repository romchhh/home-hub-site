import { CheckoutRoutePage } from "@/components/CommercePages";
import { generateLocalePageMetadata } from "@/lib/seo/generatePageMetadata";
import { localePath, isLocale } from "@/lib/i18n";
import { commercePath } from "@/lib/routes";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateLocalePageMetadata(locale, "checkout");
}

export default async function CheckoutSvPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (isLocale(locale) && locale !== "sv") {
    redirect(localePath(locale, commercePath(locale, "checkout")));
  }
  return <CheckoutRoutePage localeParam={locale} />;
}

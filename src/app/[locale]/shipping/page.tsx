import { PolicyPage } from "@/components/PolicyPage";
import { generateLocalePageMetadata } from "@/lib/seo/generatePageMetadata";
import { localePath, isLocale } from "@/lib/i18n";
import { commercePath } from "@/lib/routes";
import { redirect } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateLocalePageMetadata(locale, "shipping");
}

export default async function ShippingEnPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (isLocale(locale) && locale !== "en") {
    redirect(localePath(locale, commercePath(locale, "shipping")));
  }
  return <PolicyPage localeParam={locale} policy="shipping" />;
}

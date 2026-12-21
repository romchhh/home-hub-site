import { localePath, isLocale } from "@/lib/i18n";
import { commercePath } from "@/lib/routes";
import { notFound, redirect } from "next/navigation";

export default async function LegacyReturnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  redirect(localePath(locale, commercePath(locale, "returns")));
}

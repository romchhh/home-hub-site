"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { localePath, type Locale } from "@/lib/i18n";

const RETURN_KEY = "hh-catalog-return";

export function rememberCatalogReturn(url: string, productSlug?: string) {
  try {
    sessionStorage.setItem(
      RETURN_KEY,
      JSON.stringify({ url, productSlug: productSlug || "", at: Date.now() }),
    );
  } catch {
    // private mode
  }
}

export function readCatalogReturn(): { url: string; productSlug: string } | null {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { url?: string; productSlug?: string };
    if (!parsed.url) return null;
    return { url: parsed.url, productSlug: parsed.productSlug || "" };
  } catch {
    return null;
  }
}

export function BackToCatalogButton({
  locale,
  label,
  fallbackHref,
}: {
  locale: Locale;
  label: string;
  fallbackHref: string;
}) {
  const router = useRouter();

  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const stored = readCatalogReturn();
    const sameOriginReferrer =
      typeof document !== "undefined" &&
      document.referrer.startsWith(window.location.origin) &&
      /\/(catalog|kategori)\b/.test(document.referrer);

    if (stored?.url || sameOriginReferrer) {
      e.preventDefault();
      if (window.history.length > 1) {
        router.back();
        return;
      }
      router.push(stored?.url || fallbackHref);
    }
  }

  return (
    <p className="door-back-catalog">
      <Link href={fallbackHref || localePath(locale, "/catalog")} onClick={onClick}>
        {label}
      </Link>
    </p>
  );
}

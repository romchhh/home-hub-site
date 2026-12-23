"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { localePath, type Locale } from "@/lib/i18n";
import { getOpenedFrom, requestScrollRestore, routeKeyOf } from "@/lib/scrollMemory";

const RETURN_KEY = "hh-catalog-return";

/** Remembers the list a door was opened from. Doors opened from another door keep the list. */
export function rememberCatalogReturn() {
  const { pathname, search } = window.location;
  if (/\/catalog\/(?!saved$)[^/]+$/.test(pathname)) return;
  try {
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({ url: `${pathname}${search}` }));
  } catch {
    // private mode
  }
}

function readCatalogReturn(): string | null {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    return raw ? ((JSON.parse(raw) as { url?: string }).url ?? null) : null;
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
  const pathname = usePathname();

  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = readCatalogReturn();
    // After a language switch the saved list is in the other language.
    if (!url || url.split(/[/?]/)[1] !== pathname.split("/")[1]) return;

    e.preventDefault();
    const [path, search = ""] = url.split("?");
    const key = routeKeyOf(path, search);
    if (getOpenedFrom() === key) {
      router.back();
      return;
    }
    requestScrollRestore(key);
    router.push(url, { scroll: false });
  }

  return (
    <p className="door-back-catalog">
      <Link href={fallbackHref || localePath(locale, "/catalog")} onClick={onClick}>
        {label}
      </Link>
    </p>
  );
}

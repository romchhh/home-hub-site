"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/i18n";

export function LocaleHtmlLangClient({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en-GB" : "sv-SE";
  }, [locale]);
  return null;
}

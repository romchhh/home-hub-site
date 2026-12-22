import { formatPublishedPrice } from "@/lib/formatPrice";
import type { Locale } from "@/lib/i18n";

function stripTrailingPunctuation(text: string): string {
  return text.replace(/[.。．]+$/g, "").trim();
}

function capitalizeSentence(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Build a clean product meta description without doubled dots or a lowercase price clause. */
export function buildProductMetaDescription(opts: {
  locale: Locale;
  description: string;
  priceSek: number;
  perSqm?: boolean;
  fromLabel: string;
  override?: string;
}): string {
  const override = opts.override?.trim();
  if (override) return override.replace(/\.{2,}/g, ".");

  const base = stripTrailingPunctuation(opts.description.replace(/\.{2,}/g, "."));
  const pricePart = formatPublishedPrice(opts.locale, opts.priceSek, {
    perSqm: opts.perSqm,
    withFromPrefix: true,
    fromLabel: opts.fromLabel,
  });

  if (!pricePart) {
    return base ? `${base}.` : "";
  }

  const priceSentence = capitalizeSentence(pricePart.replace(/[.。．]+$/g, ""));
  if (!base) return `${priceSentence}.`;
  return `${base}. ${priceSentence}.`;
}

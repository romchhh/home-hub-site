import { formatPublishedPrice } from "@/lib/formatPrice";
import type { Locale } from "@/lib/i18n";

function stripTrailingPunctuation(text: string): string {
  return text.replace(/[.。．]+$/g, "").trim();
}

function capitalizeSentence(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const MAX_LENGTH = 158;

/** Shorten to whole sentences, then to a whole clause or word, without a trailing "och", "med"… */
function fitDescription(text: string, max: number): string {
  if (text.length <= max) return text;
  let kept = "";
  for (const sentence of text.split(/(?<=[.!?])\s+(?=[A-ZÅÄÖ])/)) {
    const next = kept ? `${kept} ${sentence}` : sentence;
    if (stripTrailingPunctuation(next).length > max) break;
    kept = next;
  }
  if (kept.length >= 50) return stripTrailingPunctuation(kept);

  const cut = text.slice(0, max + 1);
  const clause = Math.max(cut.lastIndexOf(" – "), cut.lastIndexOf(", "), cut.lastIndexOf(". "));
  let short = cut.slice(0, clause >= 50 ? clause : cut.lastIndexOf(" "));
  let previous = "";
  while (short !== previous) {
    previous = short;
    short = short
      .replace(/[\s,;:–-]+$/, "")
      .replace(/\s(och|eller|med|i|på|för|av|till|som|and|or|with|in|on|for|of|to|the|a|an|en|ett)$/i, "");
  }
  return stripTrailingPunctuation(short);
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
  return `${fitDescription(base, MAX_LENGTH - priceSentence.length - 3)}. ${priceSentence}.`;
}

/** Product names are stored once, with the finish in Swedish ("Alum Wood – målad"). */
const FINISH_IN_NAME: [RegExp, string][] = [
  [/lackerat glas/gi, "lacquered glass"],
  [/(?<!\p{L})målad(?!\p{L})/giu, "painted"],
  [/(?<!\p{L})grundad(?!\p{L})/giu, "primed"],
  [/(?<!\p{L})faner(?!\p{L})/giu, "veneer"],
];

export function localizedProductName(name: string, locale: Locale): string {
  if (locale !== "en") return name;
  return FINISH_IN_NAME.reduce((text, [pattern, english]) => text.replace(pattern, english), name);
}

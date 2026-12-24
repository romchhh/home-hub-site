import type { DoorModel } from "@/data/models";
import type { Locale } from "@/lib/i18n";

export const FEATURE_KEYS = ["rc3", "ei30", "termisk", "aluminiumkant", "fiskben", "chevron"] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];

type FeatureModel = Pick<
  DoorModel,
  "name" | "category" | "description" | "detailIntro" | "detailBullets" | "specs" | "hardware" | "material" | "finish"
>;

function allText(model: FeatureModel): string {
  return [
    model.name,
    model.material,
    model.finish,
    model.hardware,
    model.description,
    model.detailIntro,
    ...model.detailBullets.flatMap((b) => [b.title, b.text]),
    ...model.specs.flatMap((s) => [s.label, s.value]),
  ].join(" ");
}

/**
 * Read from the product's own text, never assumed. Each feature also belongs to one
 * category, so RC3 and EI30 can never end up on an entrance door.
 */
const RULES: Record<FeatureKey, { category: string; pattern: RegExp; nameOnly?: boolean }> = {
  rc3: { category: "apartment", pattern: /\bRC ?3\b/i },
  ei30: { category: "apartment", pattern: /\bEI ?30\b/i },
  termisk: { category: "entrance", pattern: /termisk\w* bryt|bruten köldbrygga|thermal(ly)? br[eo]/i },
  aluminiumkant: { category: "hidden", pattern: /aluminiumkant|alumini?um edge/i },
  // A floor's text can mention other patterns, so only its own name and laying count.
  fiskben: { category: "flooring", pattern: /fiskben|herringbone/i, nameOnly: true },
  chevron: { category: "flooring", pattern: /chevron/i, nameOnly: true },
};

export function modelFeatures(model: FeatureModel): FeatureKey[] {
  const text = allText(model);
  return FEATURE_KEYS.filter((key) => {
    const rule = RULES[key];
    if (model.category !== rule.category) return false;
    return rule.pattern.test(rule.nameOnly ? `${model.name} ${model.hardware}` : text);
  });
}

const LABELS: Record<FeatureKey, Record<Locale, string>> = {
  rc3: { sv: "RC3", en: "RC3" },
  ei30: { sv: "EI30", en: "EI30" },
  termisk: { sv: "Termisk brytning", en: "Thermal break" },
  aluminiumkant: { sv: "Aluminiumkant", en: "Aluminium edge" },
  fiskben: { sv: "Fiskben", en: "Herringbone" },
  chevron: { sv: "Chevron", en: "Chevron" },
};

export function featureLabel(key: FeatureKey, locale: Locale): string {
  return LABELS[key][locale];
}

export function isFeatureKey(value: string): value is FeatureKey {
  return (FEATURE_KEYS as readonly string[]).includes(value);
}

/** Two floor patterns widen the result, everything else narrows it. */
export function matchesFeatures(model: FeatureModel, wanted: FeatureKey[]): boolean {
  if (wanted.length === 0) return true;
  const has = modelFeatures(model);
  const patterns = wanted.filter((key) => key === "fiskben" || key === "chevron");
  const others = wanted.filter((key) => key !== "fiskben" && key !== "chevron");
  return (
    others.every((key) => has.includes(key)) &&
    (patterns.length === 0 || patterns.some((key) => has.includes(key)))
  );
}

/** Short facts for the product card. A fact the product does not state gives no badge. */
export function productBadges(model: FeatureModel, locale: Locale): string[] {
  const text = allText(model);
  const has = modelFeatures(model);
  const badges: string[] = [];
  if (model.category === "apartment") {
    const sound = text.match(/\b(\d{2}) ?dB\b/);
    const facts = [has.includes("rc3") && "RC3", has.includes("ei30") && "EI30", sound && `${sound[1]} dB`];
    const line = facts.filter(Boolean).join(" · ");
    if (line) badges.push(line);
  }
  if (model.category === "entrance") {
    // The description states the value of the model on the picture (single or pair).
    const ud = model.description.match(/\bUd\b[^\d]{0,12}(0[.,]\d{2})/);
    if (ud) badges.push(`Ud ${locale === "sv" ? ud[1].replace(".", ",") : ud[1].replace(",", ".")}`);
  }
  if (has.includes("aluminiumkant")) badges.push(featureLabel("aluminiumkant", locale));
  if (/måttbeställ|måttanpass|måttillverk|efter dina mått|made[- ]to[- ]measure/i.test(text)) {
    badges.push(locale === "sv" ? "Måttbeställd" : "Made to measure");
  }
  return badges;
}

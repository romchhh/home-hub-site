/** Remove undocumented 42 dB sound-insulation claims from public copy. */

const FORTY_TWO_DB = /\b42\s*dB\b/i;

export function contains42dBClaim(value: string): boolean {
  return Boolean(value) && FORTY_TWO_DB.test(value);
}

export function strip42dBSoundClaim(value: string): string {
  if (!contains42dBClaim(value)) return value;
  return value
    .replace(/\s*(?:Ljudisolering|Sound insulation)\s*[:\-]?\s*42\s*dB\.?/gi, "")
    .replace(/\s*Rw\s*42\s*dB\.?/gi, "")
    .replace(/\s*42\s*dB\.?/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\.{2,}/g, ".")
    .trim();
}

function isSoundInsulationLabel(label: string): boolean {
  const normalized = label.toLowerCase();
  return normalized.includes("ljudisolering") || normalized.includes("sound insulation");
}

function stripJsonStrings(value: unknown): unknown {
  if (typeof value === "string") return strip42dBSoundClaim(value);
  if (Array.isArray(value)) return value.map(stripJsonStrings);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      out[key] = stripJsonStrings(nested);
    }
    return out;
  }
  return value;
}

export function strip42dBFromSpecsJson(json: string): string {
  if (!json) return json;
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) {
      return JSON.stringify(stripJsonStrings(parsed));
    }
    const next = parsed
      .map((spec) => stripJsonStrings(spec))
      .filter((spec) => {
        if (!spec || typeof spec !== "object") return true;
        const row = spec as Record<string, unknown>;
        const label = [row.label_sv, row.label_en, row.label]
          .filter((part) => typeof part === "string")
          .join(" ");
        const value = [row.value_sv, row.value_en, row.value]
          .filter((part) => typeof part === "string")
          .join(" ")
          .trim();
        if (contains42dBClaim(`${label} ${value}`)) return false;
        if (isSoundInsulationLabel(label) && !value) return false;
        return true;
      });
    return JSON.stringify(next);
  } catch {
    return strip42dBSoundClaim(json);
  }
}

export function strip42dBFromJson(json: string): string {
  if (!json) return json;
  try {
    return JSON.stringify(stripJsonStrings(JSON.parse(json)));
  } catch {
    return strip42dBSoundClaim(json);
  }
}

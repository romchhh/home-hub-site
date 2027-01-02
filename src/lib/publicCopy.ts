/** Strip manufacturer names from public-facing copy. Series names (Hardy, Hardy Proof) stay. */

const BRAND_PATTERNS: { pattern: RegExp; replacement: string }[] = [
  { pattern: /Danapris Doors/gi, replacement: "" },
  { pattern: /Danapris/gi, replacement: "" },
  { pattern: /Straj/gi, replacement: "" },
  { pattern: /\bShen\b/g, replacement: "" },
];

/** Undocumented 42 dB sound-insulation claims must not appear in public copy. */
const UNDOCUMENTED_42_DB = /42\s*dB/i;

export function containsUndocumented42dBClaim(value: string): boolean {
  return Boolean(value) && UNDOCUMENTED_42_DB.test(value);
}

export function stripUndocumented42dBClaim(value: string): string {
  if (!containsUndocumented42dBClaim(value)) return value;
  return value
    .replace(/\s*(?:Ljudisolering|Sound insulation)\s*[:\-–]?\s*(?:Rw\s*)?42\s*dB\.?/gi, "")
    .replace(/\s*Rw\s*42\s*dB\.?/gi, "")
    .replace(/\s*42\s*dB\.?/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+([,.;:!?])/g, "$1")
    .replace(/\.\s*\./g, ".")
    .replace(/\s+\./g, ".")
    .trim();
}

export function sanitizePublicCopy(value: string): string {
  if (!value) return value;
  const withoutSoundClaim = stripUndocumented42dBClaim(value);
  // Leave copy without brand names untouched, so stored paragraphs are never rewritten.
  if (!containsForbiddenPublicBrand(withoutSoundClaim)) return withoutSoundClaim;
  let next = withoutSoundClaim;
  for (const { pattern, replacement } of BRAND_PATTERNS) {
    next = next.replace(pattern, replacement);
  }
  return next
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+([,.;:!?])/g, "$1")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+–\s+–/g, " –")
    .replace(/från\s+med/gi, "med")
    .replace(/from\s+with/gi, "with")
    .replace(/door from\s+with/gi, "door with")
    .replace(/innerdörr från\s+med/gi, "innerdörr med")
    .trim();
}

export function containsForbiddenPublicBrand(value: string): boolean {
  return /straj|danapris/i.test(value) || /\bShen\b/.test(value);
}

export function sanitizePublicCopyDeep<T>(value: T): T {
  if (typeof value === "string") return sanitizePublicCopy(value) as T;
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePublicCopyDeep(item)) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      out[key] = sanitizePublicCopyDeep(nested);
    }
    return out as T;
  }
  return value;
}

/** Drop spec rows whose stored value is the undocumented 42 dB claim. */
export function sanitizePublicSpecsJson(raw: string): string {
  try {
    const parsed = JSON.parse(raw || "[]") as unknown;
    if (!Array.isArray(parsed)) return sanitizePublicCopy(raw);
    const next = parsed
      .filter((row) => !containsUndocumented42dBClaim(JSON.stringify(row ?? "")))
      .map((row) => sanitizePublicCopyDeep(row));
    return JSON.stringify(next);
  } catch {
    return sanitizePublicCopy(raw);
  }
}

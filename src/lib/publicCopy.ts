/** Strip manufacturer names from public-facing copy. Series names (Hardy, Hardy Proof) stay. */

const BRAND_PATTERNS: { pattern: RegExp; replacement: string }[] = [
  { pattern: /Danapris Doors/gi, replacement: "" },
  { pattern: /Danapris/gi, replacement: "" },
  { pattern: /Straj/gi, replacement: "" },
  { pattern: /\bShen\b/g, replacement: "" },
];

export function sanitizePublicCopy(value: string): string {
  // Leave copy without brand names untouched, so stored paragraphs are never rewritten.
  if (!value || !containsForbiddenPublicBrand(value)) return value;
  let next = value;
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

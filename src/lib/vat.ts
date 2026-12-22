export const VAT_RATE = 0.25;

/** VAT portion of a VAT-inclusive SEK amount (prices include 25 % moms). */
export function vatFromInclusive(totalInclVat: number): number {
  if (!Number.isFinite(totalInclVat) || totalInclVat <= 0) return 0;
  return Math.round((totalInclVat * VAT_RATE) / (1 + VAT_RATE));
}

export function netFromInclusive(totalInclVat: number): number {
  return Math.max(0, Math.round(totalInclVat) - vatFromInclusive(totalInclVat));
}

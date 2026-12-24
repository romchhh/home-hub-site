import { depositTexts, splitDeposit } from "@/lib/deposit";
import { formatDoorPrice } from "@/lib/formatPrice";
import type { Locale } from "@/lib/i18n";

/** Rows for a totals list: half now, half later. */
export function DepositRows({ locale, totalSek }: { locale: Locale; totalSek: number }) {
  const t = depositTexts(locale);
  const { now, rest } = splitDeposit(totalSek);
  return (
    <>
      <div className="deposit-row deposit-row--now">
        <dt>{t.nowLabel}</dt>
        <dd>{formatDoorPrice(locale, now)}</dd>
      </div>
      <div className="deposit-row">
        <dt>
          {t.restLabel} – {t.restWhen}
        </dt>
        <dd>{formatDoorPrice(locale, rest)}</dd>
      </div>
    </>
  );
}

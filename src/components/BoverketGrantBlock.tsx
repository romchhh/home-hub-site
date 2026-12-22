import type { Locale } from "@/lib/i18n";
import {
  BOVERKET_GRANT_URL,
  boverketGrantLong,
  boverketGrantLongEn,
  boverketGrantShort,
  boverketGrantShortEn,
  defaultEntranceCategoryExtra,
} from "@/lib/boverketGrant";

export function BoverketGrantBlock({
  locale,
  variant,
  extra,
}: {
  locale: Locale;
  variant: "long" | "short";
  extra?: string;
}) {
  const customizedExtra =
    extra?.trim() && extra.trim() !== defaultEntranceCategoryExtra(locale).trim()
      ? extra.trim()
      : "";

  if (customizedExtra && variant === "long") {
    return (
      <aside className="boverket-grant" aria-labelledby="boverket-grant-heading">
        <div className="boverket-grant-body">
          {customizedExtra
            .split(/\n{2,}/)
            .map((block) => block.trim())
            .filter(Boolean)
            .map((block, index) => {
              if (index === 0 && !block.includes("\n") && block.length < 90) {
                return (
                  <h2 key={block} id="boverket-grant-heading" className="boverket-grant-title">
                    {block}
                  </h2>
                );
              }
              if (block.startsWith("•") || block.includes("\n•")) {
                const items = block
                  .split("\n")
                  .map((line) => line.replace(/^•\s*/, "").trim())
                  .filter(Boolean);
                return (
                  <ul key={block} className="boverket-grant-list">
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                );
              }
              const urlMatch = block.match(/https:\/\/www\.boverket\.se\/\S+/);
              if (urlMatch) {
                const href = urlMatch[0].replace(/[).,]+$/, "");
                const label =
                  locale === "sv" ? boverketGrantLong.linkLabel : boverketGrantLongEn.linkLabel;
                const text = block
                  .replace(urlMatch[0], "")
                  .replace(/[()]/g, "")
                  .replace(label, "")
                  .trim();
                return (
                  <p key={block}>
                    {text}{" "}
                    <a href={href} rel="noopener noreferrer" target="_blank">
                      {label}
                    </a>
                  </p>
                );
              }
              return <p key={block}>{block}</p>;
            })}
        </div>
      </aside>
    );
  }

  if (variant === "short") {
    const copy = locale === "sv" ? boverketGrantShort : boverketGrantShortEn;
    return (
      <aside className="boverket-grant boverket-grant--short">
        <p>
          {copy.body}{" "}
          <a href={BOVERKET_GRANT_URL} rel="noopener noreferrer" target="_blank">
            {copy.linkLabel}
          </a>
          .
        </p>
      </aside>
    );
  }

  const copy = locale === "sv" ? boverketGrantLong : boverketGrantLongEn;
  return (
    <aside className="boverket-grant" aria-labelledby="boverket-grant-heading">
      <h2 id="boverket-grant-heading" className="boverket-grant-title">
        {copy.heading}
      </h2>
      <p>{copy.intro}</p>
      <ul className="boverket-grant-list">
        {copy.bullets.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>{copy.disclaimer}</p>
      <p>
        {copy.linkLead}{" "}
        <a href={BOVERKET_GRANT_URL} rel="noopener noreferrer" target="_blank">
          {copy.linkLabel}
        </a>
      </p>
    </aside>
  );
}

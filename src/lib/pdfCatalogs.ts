import type { Locale } from "@/lib/i18n";
import { containsForbiddenPublicBrand } from "@/lib/publicCopy";

export type PdfCatalogGroup = "homehub" | "handles";

/** One PDF on /kataloger. The order in the list is the order on the page. */
export type PdfCatalog = {
  id: string;
  group: PdfCatalogGroup;
  titleSv: string;
  titleEn: string;
  descriptionSv: string;
  descriptionEn: string;
  /** Media file name, as for product images. */
  cover: string;
  /** File name in the PDF folder; empty until a PDF is uploaded. */
  file: string;
  size: number;
  visible: boolean;
};

export const PDF_FILENAME = /^[a-f0-9]{16}\.pdf$/;

export function parsePdfCatalogs(input: unknown): PdfCatalog[] {
  if (!Array.isArray(input)) throw new Error("Expected a list of catalogues");
  const ids = new Set<string>();
  return input.map((item, index) => {
    const raw = (item ?? {}) as Record<string, unknown>;
    const text = (key: string, max: number) => String(raw[key] ?? "").trim().slice(0, max);
    const catalog: PdfCatalog = {
      id: text("id", 40),
      group: raw.group === "handles" ? "handles" : "homehub",
      titleSv: text("titleSv", 120),
      titleEn: text("titleEn", 120),
      descriptionSv: text("descriptionSv", 400),
      descriptionEn: text("descriptionEn", 400),
      cover: text("cover", 200),
      file: text("file", 40),
      size: Math.max(0, Math.round(Number(raw.size) || 0)),
      visible: raw.visible === true,
    };
    const label = catalog.titleSv || `Catalogue ${index + 1}`;
    if (!/^[a-z0-9-]+$/i.test(catalog.id) || ids.has(catalog.id)) throw new Error(`${label}: invalid id`);
    ids.add(catalog.id);
    if (catalog.file && !PDF_FILENAME.test(catalog.file)) throw new Error(`${label}: invalid PDF file`);
    if (catalog.cover && !/^[\w./-]+$/.test(catalog.cover)) throw new Error(`${label}: invalid cover image`);
    const copy = [catalog.titleSv, catalog.titleEn, catalog.descriptionSv, catalog.descriptionEn].join(" ");
    if (containsForbiddenPublicBrand(copy)) throw new Error(`${label}: the text names a supplier that must not be public`);
    if (catalog.visible && !catalog.titleSv) throw new Error(`${label}: add a Swedish title before showing it`);
    if (catalog.visible && !catalog.file) throw new Error(`${label}: upload a PDF before showing it`);
    return catalog;
  });
}

export function pdfCatalogTitle(catalog: PdfCatalog, locale: Locale): string {
  return locale === "en" ? catalog.titleEn || catalog.titleSv : catalog.titleSv;
}

export function pdfCatalogDescription(catalog: PdfCatalog, locale: Locale): string {
  return locale === "en" ? catalog.descriptionEn || catalog.descriptionSv : catalog.descriptionSv;
}

/** "Home Hub – Golv" becomes "Home-Hub-Golv.pdf" in the visitor's downloads. */
export function pdfDownloadName(title: string): string {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "Katalog"}.pdf`;
}

export function formatFileSize(bytes: number, locale: Locale): string {
  const mb = bytes / (1024 * 1024);
  const value = mb < 10 ? Math.max(0.1, Math.round(mb * 10) / 10) : Math.round(mb);
  return `${value.toLocaleString(locale === "sv" ? "sv-SE" : "en-GB")} MB`;
}

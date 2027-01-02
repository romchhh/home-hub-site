import "server-only";

import type { CatalogCategoryOption, DoorCategory, DoorModel } from "@/data/models";
import {
  getModelBySlug as getStaticModelBySlug,
  getModels as getStaticModels,
  getRelatedModels,
  modelSlugs as staticModelSlugs,
} from "@/data/models";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import {
  listCategories,
  listProducts,
  listSubcategories,
} from "@/lib/admin/queries";
import type { Locale } from "@/lib/i18n";
import { categoryContentDefaults } from "@/lib/categoryDefaults";
import { localizedProductName } from "@/lib/productMeta";
import {
  containsUndocumented42dBClaim,
  sanitizePublicCopy,
  stripUndocumented42dBClaim,
} from "@/lib/publicCopy";
import { normalizeAvailability } from "@/lib/availability";

export type { CatalogCategoryOption };
export { getRelatedModels };

const FALLBACK_CATEGORIES: CatalogCategoryOption[] = [
  { slug: "entrance", name: "Entrance doors", priority: 5, subcategories: [] },
  { slug: "interior", name: "Interior doors", priority: 10, subcategories: [] },
  { slug: "hidden", name: "Hidden doors", priority: 20, subcategories: [] },
  { slug: "flooring", name: "Flooring", priority: 30, subcategories: [] },
];

const FALLBACK_CATEGORIES_SV: CatalogCategoryOption[] = [
  { slug: "entrance", name: "Ytterdörrar", priority: 5, subcategories: [] },
  { slug: "interior", name: "Innerdörrar", priority: 10, subcategories: [] },
  { slug: "hidden", name: "Dolda dörrar", priority: 20, subcategories: [] },
  { slug: "flooring", name: "Golv", priority: 30, subcategories: [] },
];

export function getCatalogCategories(locale: Locale): CatalogCategoryOption[] {
  if (isAdminDbEnabled()) {
    try {
      const rows = listCategories();
      if (rows.length > 0) {
        const en = locale === "en";
        const subs = listSubcategories();
        return rows.map((c) => {
          const defaults = categoryContentDefaults(c.slug);
          return {
            slug: c.slug,
            name: en ? c.name_en : c.name_sv,
            priority: c.priority,
            description: stripUndocumented42dBClaim(
              en
                ? c.description_en || defaults.description_en
                : c.description_sv || defaults.description_sv,
            ),
            extra: stripUndocumented42dBClaim(
              en ? c.extra_en || defaults.extra_en : c.extra_sv || defaults.extra_sv,
            ),
            h1: stripUndocumented42dBClaim(
              en ? c.h1_en || defaults.h1_en || c.name_en : c.h1_sv || defaults.h1_sv || c.name_sv,
            ),
            metaTitle: stripUndocumented42dBClaim(
              en
                ? c.meta_title_en || defaults.meta_title_en
                : c.meta_title_sv || defaults.meta_title_sv,
            ),
            metaDescription: stripUndocumented42dBClaim(
              en
                ? c.meta_description_en || defaults.meta_description_en
                : c.meta_description_sv || defaults.meta_description_sv,
            ),
            metaKeywords: en
              ? c.meta_keywords_en || defaults.meta_keywords_en
              : c.meta_keywords_sv || defaults.meta_keywords_sv,
            ogImage: c.og_image || defaults.og_image,
            subcategories: subs
              .filter((s) => s.category_id === c.id)
              .map((s) => ({
                slug: s.slug,
                name: en ? s.name_en : s.name_sv,
                priority: s.priority,
              })),
          };
        });
      }
    } catch {
      // fall through
    }
  }
  const fallback = locale === "en" ? FALLBACK_CATEGORIES : FALLBACK_CATEGORIES_SV;
  return fallback.map((c) => {
    const defaults = categoryContentDefaults(c.slug);
    const en = locale === "en";
    return {
      ...c,
      description: stripUndocumented42dBClaim(en ? defaults.description_en : defaults.description_sv),
      extra: stripUndocumented42dBClaim(en ? defaults.extra_en : defaults.extra_sv),
      h1: stripUndocumented42dBClaim(en ? defaults.h1_en : defaults.h1_sv),
      metaTitle: stripUndocumented42dBClaim(en ? defaults.meta_title_en : defaults.meta_title_sv),
      metaDescription: stripUndocumented42dBClaim(
        en ? defaults.meta_description_en : defaults.meta_description_sv,
      ),
      metaKeywords: en ? defaults.meta_keywords_en : defaults.meta_keywords_sv,
      ogImage: defaults.og_image,
    };
  });
}

function mapDbProduct(
  p: {
    slug: string;
    name: string;
    image: string;
    gallery_json: string;
    category_slug?: string;
    subcategory_slug?: string | null;
    subcategory_name_sv?: string | null;
    subcategory_name_en?: string | null;
    price_sek: number;
    purchasable?: number | null;
    label_sv: string;
    label_en: string;
    material_sv: string;
    material_en: string;
    finish_sv: string;
    finish_en: string;
    hardware_sv: string;
    hardware_en: string;
    colors_json: string;
    description_sv: string;
    description_en: string;
    detail_intro_sv: string;
    detail_intro_en: string;
    detail_bullets_json: string;
    specs_json: string;
    availability?: string;
    meta_title_sv?: string;
    meta_title_en?: string;
    meta_description_sv?: string;
    meta_description_en?: string;
    meta_keywords_sv?: string;
    meta_keywords_en?: string;
    og_image?: string;
    h1_sv?: string;
    h1_en?: string;
  },
  locale: Locale,
): DoorModel {
  const en = locale === "en";
  const colors = JSON.parse(p.colors_json || "[]") as {
    hex: string;
    name_sv?: string;
    name_en?: string;
    name?: string;
  }[];
  const bullets = JSON.parse(p.detail_bullets_json || "[]") as {
    title_sv?: string;
    title_en?: string;
    text_sv?: string;
    text_en?: string;
  }[];
  const specs = JSON.parse(p.specs_json || "[]") as {
    label_sv?: string;
    label_en?: string;
    value_sv?: string;
    value_en?: string;
  }[];
  const category = (p.category_slug || "interior") as Exclude<DoorCategory, "all">;
  const subcategory =
    p.subcategory_slug
      ? {
          slug: p.subcategory_slug,
          name: (en ? p.subcategory_name_en : p.subcategory_name_sv) || p.subcategory_slug,
        }
      : null;

  return {
    slug: p.slug,
    name: localizedProductName(p.name, locale),
    image: p.image,
    gallery: JSON.parse(p.gallery_json || "[]") as string[],
    category,
    subcategory,
    priceSek: p.price_sek,
    purchasable: p.purchasable !== 0,
    label: stripUndocumented42dBClaim(en ? p.label_en : p.label_sv),
    material: stripUndocumented42dBClaim(en ? p.material_en : p.material_sv),
    finish: stripUndocumented42dBClaim(en ? p.finish_en : p.finish_sv),
    hardware: stripUndocumented42dBClaim(en ? p.hardware_en : p.hardware_sv),
    colors: colors.map((c) => ({
      hex: c.hex,
      name: en ? c.name_en || c.name || "" : c.name_sv || c.name || "",
    })),
    description: sanitizePublicCopy(en ? p.description_en : p.description_sv),
    detailIntro: sanitizePublicCopy(en ? p.detail_intro_en : p.detail_intro_sv),
    detailBullets: bullets.map((b) => ({
      title: sanitizePublicCopy((en ? b.title_en : b.title_sv) || ""),
      text: sanitizePublicCopy((en ? b.text_en : b.text_sv) || ""),
    })),
    specs: specs
      .filter((s) => {
        const label = (en ? s.label_en : s.label_sv) || "";
        const value = (en ? s.value_en : s.value_sv) || "";
        return !containsUndocumented42dBClaim(label) && !containsUndocumented42dBClaim(value);
      })
      .map((s) => ({
        label: sanitizePublicCopy((en ? s.label_en : s.label_sv) || ""),
        value: sanitizePublicCopy((en ? s.value_en : s.value_sv) || ""),
      })),
    availability: normalizeAvailability(p.availability),
    metaTitle: stripUndocumented42dBClaim((en ? p.meta_title_en : p.meta_title_sv) || ""),
    metaDescription: stripUndocumented42dBClaim((en ? p.meta_description_en : p.meta_description_sv) || ""),
    metaKeywords: (en ? p.meta_keywords_en : p.meta_keywords_sv) || "",
    ogImage: p.og_image || "",
    h1: stripUndocumented42dBClaim((en ? p.h1_en : p.h1_sv) || ""),
  };
}

function sanitizeDoorModel(model: DoorModel): DoorModel {
  return {
    ...model,
    label: stripUndocumented42dBClaim(model.label),
    material: stripUndocumented42dBClaim(model.material),
    finish: stripUndocumented42dBClaim(model.finish),
    hardware: stripUndocumented42dBClaim(model.hardware),
    description: sanitizePublicCopy(model.description),
    detailIntro: sanitizePublicCopy(model.detailIntro),
    detailBullets: model.detailBullets.map((b) => ({
      title: sanitizePublicCopy(b.title),
      text: sanitizePublicCopy(b.text),
    })),
    specs: model.specs
      .filter(
        (s) =>
          !containsUndocumented42dBClaim(s.label) &&
          !containsUndocumented42dBClaim(s.value),
      )
      .map((s) => ({
        label: sanitizePublicCopy(s.label),
        value: sanitizePublicCopy(s.value),
      })),
    metaTitle: model.metaTitle ? stripUndocumented42dBClaim(model.metaTitle) : model.metaTitle,
    metaDescription: model.metaDescription
      ? stripUndocumented42dBClaim(model.metaDescription)
      : model.metaDescription,
    h1: model.h1 ? stripUndocumented42dBClaim(model.h1) : model.h1,
  };
}

export function getModels(locale: Locale): DoorModel[] {
  if (isAdminDbEnabled()) {
    try {
      const rows = listProducts({ includeDrafts: false });
      if (rows.length > 0) return rows.map((p) => mapDbProduct(p, locale));
    } catch {
      // fall through to static catalogue
    }
  }
  return getStaticModels(locale).map(sanitizeDoorModel);
}

export function getModelBySlug(
  slug: string,
  locale: Locale,
): DoorModel | undefined {
  if (isAdminDbEnabled()) {
    try {
      const rows = listProducts({ includeDrafts: false });
      const found = rows.find((p) => p.slug === slug);
      if (found) return mapDbProduct(found, locale);
    } catch {
      // fall through
    }
  }
  const fallback = getStaticModelBySlug(slug, locale);
  if (!fallback) return undefined;
  return sanitizeDoorModel(fallback);
}

/** Prefer DB slugs when available (call at build / request — do not evaluate at module load). */
export function getAllModelSlugs(): string[] {
  if (isAdminDbEnabled()) {
    try {
      const rows = listProducts({ includeDrafts: false });
      if (rows.length > 0) return rows.map((p) => p.slug);
    } catch {
      // fall through
    }
  }
  return staticModelSlugs;
}

/** @deprecated Prefer getAllModelSlugs() — kept for existing imports. */
export const modelSlugs = staticModelSlugs;

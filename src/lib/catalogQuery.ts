import type { DoorCategory } from "@/data/models";
import {
  createDefaultCatalogFilters,
  type CatalogFilterState,
  type CatalogPriceBounds,
} from "@/lib/catalogFilter";

import { isFeatureKey } from "@/lib/productFeatures";

export type CatalogSort = "default" | "name" | "price-asc" | "price-desc";

export type CatalogQueryState = {
  searchQuery: string;
  filters: CatalogFilterState;
  sort: CatalogSort;
};

const SORTS: CatalogSort[] = ["default", "name", "price-asc", "price-desc"];

export function isCatalogSort(value: string | null): value is CatalogSort {
  return Boolean(value && SORTS.includes(value as CatalogSort));
}

export function parseCatalogQuery(
  params: URLSearchParams | { get(name: string): string | null },
  bounds: CatalogPriceBounds | null,
  lockedCategory?: string,
): CatalogQueryState {
  const defaults = createDefaultCatalogFilters(bounds);
  const categoryParam = lockedCategory || params.get("category") || "all";
  const subcategory = params.get("sub") || params.get("subcategory") || "all";
  const material = params.get("material") || "all";
  const colorHex = params.get("color") || "all";
  const priceMinRaw = params.get("priceMin");
  const priceMaxRaw = params.get("priceMax");
  const sortRaw = params.get("sort");

  const priceMin = priceMinRaw != null && priceMinRaw !== "" ? Number(priceMinRaw) : defaults.priceMin;
  const priceMax = priceMaxRaw != null && priceMaxRaw !== "" ? Number(priceMaxRaw) : defaults.priceMax;

  return {
    searchQuery: params.get("q") || params.get("search") || "",
    sort: isCatalogSort(sortRaw) ? sortRaw : "default",
    filters: {
      category: (categoryParam || "all") as DoorCategory,
      subcategory: subcategory || "all",
      material,
      colorHex,
      features: [...new Set((params.get("egenskaper") || "").split(",").filter(isFeatureKey))],
      priceMin: Number.isFinite(priceMin) ? priceMin : defaults.priceMin,
      priceMax: Number.isFinite(priceMax) ? priceMax : defaults.priceMax,
    },
  };
}

export function catalogQueryToSearchParams(
  state: CatalogQueryState,
  bounds: CatalogPriceBounds | null,
  opts?: { omitCategory?: boolean },
): URLSearchParams {
  const params = new URLSearchParams();
  const defaults = createDefaultCatalogFilters(bounds);

  if (state.searchQuery.trim()) params.set("q", state.searchQuery.trim());
  if (!opts?.omitCategory && state.filters.category !== "all") {
    params.set("category", state.filters.category);
  }
  if (state.filters.subcategory !== "all") params.set("sub", state.filters.subcategory);
  if (state.filters.material !== "all") params.set("material", state.filters.material);
  if (state.filters.colorHex !== "all") params.set("color", state.filters.colorHex);
  if (state.filters.features.length > 0) params.set("egenskaper", state.filters.features.join(","));
  if (bounds && state.filters.priceMin > defaults.priceMin) {
    params.set("priceMin", String(state.filters.priceMin));
  }
  if (bounds && state.filters.priceMax < defaults.priceMax) {
    params.set("priceMax", String(state.filters.priceMax));
  }
  if (state.sort !== "default") params.set("sort", state.sort);
  return params;
}

export function catalogQueryString(
  state: CatalogQueryState,
  bounds: CatalogPriceBounds | null,
  opts?: { omitCategory?: boolean },
): string {
  const params = catalogQueryToSearchParams(state, bounds, opts);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

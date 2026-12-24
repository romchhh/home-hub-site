import type { DoorModel } from "@/data/models";

type SearchModel = Pick<
  DoorModel,
  "name" | "label" | "subcategory" | "material" | "finish" | "hardware" | "description"
>;

/** Every word must occur somewhere, in any order: "dold målad" finds "målad … dold". */
export function matchesSearch(model: SearchModel, query: string): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = [
    model.name,
    model.label,
    model.subcategory?.name,
    model.material,
    model.finish,
    model.hardware,
    model.description,
  ]
    .join(" ")
    .toLowerCase();
  return words.every((word) => haystack.includes(word));
}

/** Name matches come first, then the catalogue's own order. */
export function searchModels<T extends SearchModel>(models: T[], query: string, limit: number): T[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const rank = (model: T) => {
    const name = model.name.toLowerCase();
    return name.startsWith(q) ? 0 : name.includes(q) ? 1 : 2;
  };
  return models
    .filter((model) => matchesSearch(model, q))
    .map((model, index) => ({ model, index, rank: rank(model) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.model);
}

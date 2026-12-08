/**
 * URL-backed catalogue filter state.
 *
 * The filter bar is a set of plain links, so the URL *is* the state. Keeping
 * the parse/serialise rules in one pure module means every link builder
 * produces the same canonical URL for the same selection.
 *
 * Multi-value parameters are comma separated:
 *   /products/filter?use=promotional,fashion-retail
 *
 * The unfiltered catalogue (`/products`) is a static file, so every URL that
 * carries a query goes to `/products/filter`, which is rendered on request.
 */

export type CatalogueState = {
  material: string[];
  category: string[];
  product: string[];
  use: string[];
  industry: string[];
  model: string[];
  method: string[];
};

export const EMPTY_CATALOGUE_STATE: CatalogueState = {
  material: [],
  category: [],
  product: [],
  use: [],
  industry: [],
  model: [],
  method: [],
};

/** Parameter order is fixed so one selection always maps to one URL. */
const PARAM_ORDER: (keyof CatalogueState)[] = [
  "material",
  "category",
  "product",
  "use",
  "industry",
  "model",
  "method",
];

export function parseListParam(
  value: string | string[] | undefined,
): string[] {
  if (value === undefined) return [];
  const raw = Array.isArray(value) ? value : [value];
  const out: string[] = [];
  for (const entry of raw) {
    for (const part of entry.split(",")) {
      const trimmed = part.trim();
      if (trimmed && !out.includes(trimmed)) out.push(trimmed);
    }
  }
  return out;
}

export function readCatalogueState(
  searchParams: Record<string, string | string[] | undefined>,
): CatalogueState {
  return {
    material: parseListParam(searchParams.material),
    category: parseListParam(searchParams.category),
    product: parseListParam(searchParams.product),
    use: parseListParam(searchParams.use),
    industry: parseListParam(searchParams.industry),
    model: parseListParam(searchParams.model),
    method: parseListParam(searchParams.method),
  };
}

export function buildCatalogueHref(
  state: CatalogueState,
  overrides?: Partial<CatalogueState>,
): string {
  const merged: CatalogueState = { ...state, ...(overrides ?? {}) };
  const params = new URLSearchParams();
  for (const key of PARAM_ORDER) {
    const values = merged[key];
    if (values.length === 0) continue;
    params.set(key, values.join(","));
  }
  const query = params.toString();
  return query ? `/products/filter?${query}` : "/products";
}

export function toggleValue(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function countActive(state: CatalogueState): number {
  return PARAM_ORDER.reduce((total, key) => total + state[key].length, 0);
}

import { readFileSync } from "node:fs";
import {
  PRODUCT_TAXONOMY,
  PRODUCT_SUB_CATEGORIES,
} from "../../src/lib/product-taxonomy.ts";

const map = JSON.parse(readFileSync("data/category-map.json", "utf8"));

const mainSlugs = new Set(PRODUCT_TAXONOMY.map((m) => m.slug));
const subSlugs = new Set(PRODUCT_SUB_CATEGORIES.map((s) => s.slug));

console.log("main:", mainSlugs.size, "sub:", subSlugs.size);

const rows = [];
for (const [legacy, entry] of Object.entries(map)) {
  const target = entry.primary_target;
  const kind = mainSlugs.has(legacy)
    ? "main"
    : subSlugs.has(legacy)
      ? "sub"
      : "legacy";
  rows.push({ legacy, target, kind, targetIsSub: subSlugs.has(target) });
}

console.table(rows);

/**
 * List the products whose description still carries no size and show the
 * size fields the source actually provides for them.
 *
 * Usage: node scripts/seo-master/inspect8.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { parseSpecs } from "./classify.mjs";

const ROOT = process.cwd();
const rows = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "seo-master.json"), "utf8"),
);
const handwritten = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
);
const aliById = new Map(handwritten.map((p) => [String(p.id), p]));

let n = 0;
for (const row of rows) {
  if (/\d+\s*(?:cm|mm|inch|L\b|litre|capacity|dimensions|size)/i.test(row.description ?? "")) {
    continue;
  }
  n += 1;
  if (n > 12) break;
  const source = aliById.get(row.product_id);
  const specs = source ? parseSpecs(source.description) : {};
  console.log(`- ${row.product_id}`);
  console.log(`    sizes=${JSON.stringify(source?.sizes ?? [])} spec.size=${specs.size ?? ""} spec.capacity=${specs.capacity ?? ""}`);
}
console.log(`total: ${n}`);

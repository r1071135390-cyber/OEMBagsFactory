/**
 * Print concrete examples of each copy defect so the fixes can target the
 * real strings instead of guessing.
 *
 * Usage: node scripts/seo-master/inspect5.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const rows = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "seo-master.json"), "utf8"),
);

function show(label, pattern, limit = 6) {
  console.log(`\n=== ${label} ===`);
  let n = 0;
  for (const row of rows) {
    const text = row.description ?? "";
    const m = text.match(pattern);
    if (!m) continue;
    n += 1;
    if (n > limit) break;
    console.log(`- ${row.product_id} :: ${text.slice(0, 240)}`);
    console.log(`  match: "${m[0]}"`);
  }
  console.log(`total: ${n}${n > limit ? " (truncated)" : ""}`);
}

show("doublePeriod", /\.\.\s|\.\.$/);
show("capitalAfterArticle", /\b(?:A|An)\s+[A-Z][a-z]+/);
show("vagueConstruction", /standard construction/);
show("bulkFallback", /bulk quantities/);

console.log("\n=== products with no structure fact in the description ===");
const noStruct = rows.filter((r) => !/with |capacity|dimensions/.test(r.description ?? ""));
for (const row of noStruct.slice(0, 6)) {
  console.log(`- ${row.product_id} :: ${row.description}`);
}
console.log(`total: ${noStruct.length}`);

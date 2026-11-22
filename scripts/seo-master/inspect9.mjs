/**
 * Print a sample of finished rows so the copy can be read end to end.
 *
 * Usage: node scripts/seo-master/inspect9.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const rows = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "seo-master.json"), "utf8"),
);

const picks = [
  "seed-canvas-tote",
  "seed-rolltop-backpack",
  "seed-laptop-sleeve",
  "seed-paxdun-luggage-cover",
];
for (const id of picks) {
  const row = rows.find((r) => r.product_id === id);
  if (!row) continue;
  console.log(`\n### ${row.new_name}  [${row.main_category} → ${row.subcategory}]`);
  console.log(`URL: ${row.current_url}`);
  console.log(`SEO title: ${row.seo_title}`);
  console.log(`Meta: ${row.meta_description}`);
  console.log(`Description: ${row.description}`);
}

console.log("\n### three scraped products ###");
let n = 0;
for (const row of rows) {
  if (row.source !== "ali") continue;
  n += 1;
  if (n > 3) break;
  console.log(`\n### ${row.new_name}  [${row.main_category} → ${row.subcategory}]`);
  console.log(`Description: ${row.description}`);
}

const lengths = rows.map((r) => r.description.length);
console.log(`\ndescription length: min=${Math.min(...lengths)} max=${Math.max(...lengths)}`);
const metaLengths = rows.map((r) => r.meta_description.length);
console.log(`meta length: min=${Math.min(...metaLengths)} max=${Math.max(...metaLengths)}`);

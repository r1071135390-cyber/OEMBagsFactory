/**
 * Print the remaining capitalisation and size defects with context.
 *
 * Usage: node scripts/seo-master/inspect7.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const rows = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "seo-master.json"), "utf8"),
);

console.log("=== capital after article ===");
let n = 0;
for (const row of rows) {
  const m = String(row.description ?? "").match(/\b(?:A|An)\s+[A-Z][a-z]+/);
  if (!m) continue;
  n += 1;
  if (n <= 10) console.log(`- ${row.product_id} :: ${row.description.slice(0, 170)}`);
}
console.log(`total: ${n}`);

console.log("\n=== descriptions without a size ===");
n = 0;
for (const row of rows) {
  if (/\d+\s*(?:cm|L|capacity|dimensions)/i.test(row.description ?? "")) continue;
  n += 1;
  if (n <= 10) console.log(`- ${row.product_id} :: ${row.description.slice(0, 170)}`);
}
console.log(`total: ${n}`);

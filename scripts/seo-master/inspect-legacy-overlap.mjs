/**
 * Report how the 26 legacy category slugs overlap with the new two-level
 * product axis.
 *
 * Usage: node scripts/seo-master/inspect-legacy-overlap.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const map = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "category-map.json"), "utf8"),
);

const src = fs.readFileSync(
  path.join(ROOT, "src", "lib", "product-taxonomy.ts"),
  "utf8",
);

const subs = [...src.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
const mainSlugs = [...src.matchAll(/^\s{2}slug:\s*"([a-z0-9-]+)"/gm)].map(
  (m) => m[1],
);

const legacy = Object.keys(map);

console.log("new sub slugs:", subs.length);
console.log(
  "legacy that ARE new subs:",
  legacy.filter((s) => subs.includes(s)).join(", "),
);
console.log(
  "legacy that ARE new mains:",
  legacy.filter((s) => mainSlugs.includes(s)).join(", "),
);
console.log(
  "legacy that are neither:",
  legacy.filter((s) => !subs.includes(s) && !mainSlugs.includes(s)).join(", "),
);

const distTotal = legacy.map((s) => {
  const d = map[s].distribution;
  const sum = d.reduce((acc, x) => acc + x.count, 0);
  return [s, d.length, sum];
});
console.log("\nlegacy slug | #dist subs | total count");
for (const [s, n, sum] of distTotal) {
  console.log(`${s.padEnd(26)} ${String(n).padStart(3)} ${String(sum).padStart(5)}`);
}

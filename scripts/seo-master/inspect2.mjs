/** Inspect ali records for materials, lead time and spec fields. */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ali = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
);

const cross = ali.find((p) => /black-crossbody/.test(p.slug ?? ""));
console.log("crossbody materials:", JSON.stringify(cross.materials));
console.log("crossbody lead_time_days:", cross.lead_time_days);
console.log("crossbody keys:", Object.keys(cross).join(", "));

console.log("\nlead_time present:", ali.filter((p) => Number.isFinite(Number(p.lead_time_days))).length, "/", ali.length);
console.log("distinct lead times:", [...new Set(ali.map((p) => p.lead_time_days))].slice(0, 15));

const specKeys = new Map();
for (const p of ali) {
  const m = String(p.description ?? "").match(/Key specifications — ([^]*?)\n\n/);
  if (!m) continue;
  for (const part of m[1].split(";")) {
    const i = part.indexOf(":");
    if (i === -1) continue;
    const k = part.slice(0, i).trim().toLowerCase();
    specKeys.set(k, (specKeys.get(k) ?? 0) + 1);
  }
}
console.log("\nspec keys:", JSON.stringify([...specKeys.entries()].sort((a, b) => b[1] - a[1])));

// how many have a lining material / closure that is not none
const withLining = ali.filter((p) => /Lining Material: (?!None)/i.test(p.description ?? "")).length;
console.log("with lining material:", withLining);

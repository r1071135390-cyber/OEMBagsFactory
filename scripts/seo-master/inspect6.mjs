/**
 * Inspect the ali catalogue for the data needed to repair the copy:
 * size strings that can be quoted safely, and material conflicts between the
 * structured "Material" spec field and the material list.
 *
 * Usage: node scripts/seo-master/inspect6.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { parseSpecs, materialPhrase } from "./classify.mjs";

const ROOT = process.cwd();
const ali = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
);

console.log("=== sample size strings ===");
const sizes = new Map();
for (const product of ali) {
  for (const size of product.sizes ?? []) {
    sizes.set(size, (sizes.get(size) ?? 0) + 1);
  }
}
const sorted = [...sizes.entries()].sort((a, b) => b[1] - a[1]);
for (const [size, count] of sorted.slice(0, 30)) console.log(`${count}\t${size}`);
console.log(`distinct sizes: ${sizes.size}`);

const RANGE = /(\d+(?:\.\d+)?)\s*[-–—~to]+\s*(\d+(?:\.\d+)?)\s*cm/i;
const DIM = /(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/i;
let rangeHit = 0;
let dimHit = 0;
let noHit = 0;
const misses = [];
for (const product of ali) {
  const list = product.sizes ?? [];
  const specs = parseSpecs(product.description);
  const candidates = [specs.size, ...list].filter(Boolean).map(String);
  const hit = candidates.find(
    (text) => RANGE.test(text) || DIM.test(text),
  );
  if (hit) {
    if (RANGE.test(hit)) rangeHit += 1;
    else dimHit += 1;
  } else {
    noHit += 1;
    if (misses.length < 15) misses.push([product.id, specs.size ?? "", list.join("|")]);
  }
}
console.log(`\nsize usable: range=${rangeHit} dim=${dimHit} none=${noHit}`);
for (const [id, specSize, list] of misses) {
  console.log(`- ${id} :: spec="${specSize}" list="${list}"`);
}

console.log("\n=== material conflicts (spec vs list) ===");
const FAMILY = {
  "Non-Woven": "fabric",
  "Cotton Canvas": "fabric",
  Canvas: "fabric",
  Cotton: "natural",
  Jute: "natural",
  "Kraft Paper": "sheet",
  "DuPont Paper": "sheet",
  PVC: "film",
  PU: "film",
  Oxford: "synthetic",
  Felt: "fabric",
  Nylon: "synthetic",
  Polyester: "synthetic",
  Mesh: "fabric",
  "Aluminium Foil": "sheet",
  Corduroy: "fabric",
  Leather: "hide",
  Paper: "sheet",
  TPU: "film",
  EVA: "film",
};
const SPEC_ONLY = /^(?!.*\b(?:non[-\s]?woven|cotton canvas|canvas|cotton|jute|kraft|dupont|pvc|pu |pu$|oxford|felt|nylon|polyester|mesh|aluminium foil|corduroy|leather|paper|tpu|eva)\b)/i;
let hardConflict = 0;
let softConflict = 0;
const hard = [];
const soft = [];
for (const product of ali) {
  const specs = parseSpecs(product.description);
  const specMaterial = specs.material;
  if (!specMaterial) continue;
  const fromList = materialPhrase(product.materials);
  const fromSpec = materialPhrase([specMaterial]);
  if (fromSpec === "Mixed" || fromList === "Mixed") continue;
  if (fromSpec === fromList) continue;
  const a = FAMILY[fromSpec];
  const b = FAMILY[fromList];
  if (a && b && a !== b) {
    hardConflict += 1;
    if (hard.length < 12) hard.push([product.id, specMaterial, fromSpec, product.materials.join("|"), fromList]);
  } else {
    softConflict += 1;
    if (soft.length < 12) soft.push([product.id, specMaterial, fromSpec, product.materials.join("|"), fromList]);
  }
}
console.log(`hard (different family): ${hardConflict}`);
for (const row of hard) console.log(`  ${row[0]} spec="${row[1]}" -> ${row[2]} | list="${row[3]}" -> ${row[4]}`);
console.log(`soft (same family): ${softConflict}`);
for (const row of soft) console.log(`  ${row[0]} spec="${row[1]}" -> ${row[2]} | list="${row[3]}" -> ${row[4]}`);

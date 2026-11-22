/** Measure how many products have no structural facts left after filtering. */
import fs from "node:fs";
import path from "node:path";

import { classifySubcategory, parseSpecs } from "./classify.mjs";
import { filterStructure, structureFacts } from "./content.mjs";

const ROOT = process.cwd();
const ali = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
);

let empty = 0;
let noCapacity = 0;
const samples = [];
for (const p of ali) {
  const facts = filterStructure(structureFacts(p), "");
  const specs = parseSpecs(p.description);
  const cap = /(\d+(?:\.\d+)?)\s*(?:l|litre|liter)\b/i.test(specs.capacity ?? "");
  if (facts.length === 0) {
    empty += 1;
    if (samples.length < 10) {
      samples.push({
        slug: p.slug,
        closure: specs.closure,
        style: specs.style,
        feature: specs.feature,
        interior: specs.interior,
        handle: specs.handle,
        cap: specs.capacity,
        size: specs.size,
      });
    }
  }
  if (!cap) noCapacity += 1;
}
console.log("ali with zero structure facts:", empty, "/", ali.length);
console.log("ali without capacity:", noCapacity);
console.log(JSON.stringify(samples, null, 2));

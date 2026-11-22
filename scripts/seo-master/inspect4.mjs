/** Compare spec material with the scraped materials list. */
import fs from "node:fs";
import path from "node:path";

import { materialPhrase, parseSpecs } from "./classify.mjs";

const ROOT = process.cwd();
const ali = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
);

let differ = 0;
const samples = [];
let closureKey = 0;
for (const p of ali) {
  const specs = parseSpecs(p.description);
  if (specs["closure type"]) closureKey += 1;
  const listPhrase = materialPhrase(p.materials);
  const specPhrase = specs.material ? materialPhrase([specs.material]) : "";
  if (specPhrase && specPhrase !== listPhrase) {
    differ += 1;
    if (samples.length < 12) {
      samples.push({
        slug: p.slug.slice(0, 60),
        spec: specs.material,
        list: p.materials.join(" | "),
        listPhrase,
        specPhrase,
      });
    }
  }
}
console.log("ali with spec 'closure type':", closureKey, "/", ali.length);
console.log("spec material differs from list phrase:", differ, "/", ali.length);
console.log(JSON.stringify(samples, null, 2));

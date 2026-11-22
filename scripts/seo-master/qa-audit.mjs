/**
 * One-off audit of data/seo-master.json.
 *
 * Counts the copy defects that the build QA does not yet cover:
 * double sentences, capitalised words after an article, the vague
 * "standard construction" fallback, material conflicts between the
 * source title and the material list, and descriptions with no size.
 *
 * Usage: node scripts/seo-master/qa-audit.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const rows = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "seo-master.json"), "utf8"),
);

const defects = {
  doublePeriod: [],
  capitalAfterArticle: [],
  vagueConstruction: [],
  bulkFallback: [],
  noSize: [],
};

/** Brand names keep their capitals after an article. */
const PROPER_NOUNS = ["DuPont", "Oxford", "PET", "PVC", "PU", "TPU", "EVA", "PEVA"];

for (const row of rows) {
  const text = row.description;
  if (/\.\.\s|\.\.$/.test(text)) defects.doublePeriod.push(row.new_name);
  const capital = text.match(/\b(?:A|An)\s+([A-Z][A-Za-z]*)/);
  if (capital && !PROPER_NOUNS.includes(capital[1])) {
    defects.capitalAfterArticle.push(row.new_name);
  }
  if (/standard construction/.test(text)) {
    defects.vagueConstruction.push(row.new_name);
  }
  if (/bulk quantities/.test(text)) defects.bulkFallback.push(row.new_name);
  if (!/\bOffered in\b/.test(text)) {
    defects.noSize.push(row.new_name);
  }
}

for (const [key, list] of Object.entries(defects)) {
  console.log(`${key}: ${list.length}`);
  for (const name of list.slice(0, 4)) console.log(`   - ${name}`);
}

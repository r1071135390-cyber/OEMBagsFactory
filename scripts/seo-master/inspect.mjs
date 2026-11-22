/** Quick inspection of the scraped product records. */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ali = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "ali-products.json"), "utf8"),
);

const withSizes = ali.filter((p) => (p.sizes ?? []).length);
console.log("ali total:", ali.length, "with sizes:", withSizes.length);
console.log("sample sizes:", JSON.stringify(withSizes.slice(0, 8).map((p) => p.sizes)));

const cross = ali.find((p) => /black crossbody/i.test(p.name ?? ""));
console.log("\ncrossbody:", JSON.stringify(cross, null, 2).slice(0, 1400));

const moqs = ali.map((p) => Number(p.moq)).filter(Number.isFinite);
const low = moqs.filter((m) => m < 5);
console.log("\nmoq<5:", low.length, "distinct:", [...new Set(low)].slice(0, 20));

const noDesc = ali.filter((p) => !p.description);
console.log("no description:", noDesc.length);
const noCustom = ali.filter((p) => !(p.customizations ?? []).length);
console.log("no customizations:", noCustom.length);

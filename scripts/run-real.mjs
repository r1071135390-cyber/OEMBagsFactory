#!/usr/bin/env node
/**
 * Runs a project binary from the REAL path of the project root.
 *
 * On this machine the workspace directory is a junction:
 *   C:\Users\Administrator\AppData\Roaming\TRAE SOLO CN\ModularData\...
 *     -> D:\C盘瘦身目录\TraeData\...
 * Turbopack and the OpenNext builder concatenate the absolute path they are
 * given with the project root, so launching them through the junction produces
 * duplicated paths such as
 *   "...\D:\C盘瘦身目录\...\.next\dev\routes-manifest.json"  (ENOENT / os error 123)
 * Resolving the junction before spawning removes that failure mode entirely.
 *
 * Usage:
 *   node scripts/run-real.mjs <package> <binName> [args...]
 *   node scripts/run-real.mjs next next dev
 *   node scripts/run-real.mjs @opennextjs/cloudflare opennextjs-cloudflare build
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [pkg, binName, ...args] = process.argv.slice(2);

if (!pkg || !binName) {
  console.error(
    "Usage: node scripts/run-real.mjs <package> <binName> [args...]",
  );
  process.exit(1);
}

const projectRoot = realpathSync(
  resolve(dirname(fileURLToPath(import.meta.url)), ".."),
);
const manifestPath = join(projectRoot, "node_modules", pkg, "package.json");

if (!existsSync(manifestPath)) {
  console.error(`Cannot find "${pkg}" under ${projectRoot}/node_modules`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const binField = manifest.bin;
const relativeBin = typeof binField === "string" ? binField : binField?.[binName];

if (!relativeBin) {
  console.error(`"${binName}" is not a bin entry of ${pkg}`);
  process.exit(1);
}

if (resolve(process.cwd()) !== projectRoot) {
  console.log(`[run-real] project root: ${projectRoot}`);
}

const entry = join(projectRoot, "node_modules", pkg, relativeBin);

const child = spawn(process.execPath, [entry, ...args], {
  cwd: projectRoot,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});

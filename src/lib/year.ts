import { cacheLife } from "next/cache";

/**
 * Current year, prerendered and cached so the footer can use it inside a
 * static shell without tripping the unstable-value check.
 */
export async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

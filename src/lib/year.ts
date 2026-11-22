/**
 * Current year. Kept as a plain synchronous helper so the footer can read it
 * without suspending the whole shell.
 */
export function getCurrentYear(): number {
  return new Date().getFullYear();
}

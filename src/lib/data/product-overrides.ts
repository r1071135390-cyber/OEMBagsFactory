/**
 * The optimised product copy and the product axis applied to a product row.
 *
 * The values come from the SEO master table and are keyed by product slug.
 */
export type ProductOverride = {
  name: string;
  summary: string;
  description: string;
  /** Slug of the single main category on the two-level product axis. */
  main_category: string;
  /** Slug of the single subcategory on the two-level product axis. */
  subcategory: string;
  /**
   * Auxiliary cross-links only: related subcategory slugs on the same axis.
   * They drive internal linking and related-product blocks, never the
   * canonical classification of the product.
   */
  auxiliary_categories?: string[];
  /** Set when a product leaves the catalogue. */
  published?: boolean;
};

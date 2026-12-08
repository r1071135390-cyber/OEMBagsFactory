"use client";

import { useEffect } from "react";

/**
 * `/products` is a static file, so the query string of an old filtered URL
 * (`/products?material=canvas`) never reaches the server. Move the visitor to
 * the dynamic filtered view with the same query.
 */
export function CatalogueQueryRedirect() {
  useEffect(() => {
    if (window.location.search) {
      window.location.replace(`/products/filter${window.location.search}`);
    }
  }, []);

  return null;
}

import type { Json, Product } from "@/types/database";

/**
 * Local fallback catalogue.
 *
 * Used when Supabase is not configured (fresh clone, CI, offline development)
 * so that every page still renders with real content instead of an error.
 * Once Supabase is connected these rows mirror `public.products`.
 */
export const SEED_PRODUCTS: Product[] = [
  {
    id: "seed-canvas-tote",
    slug: "heavy-canvas-tote",
    name: "Heavy Canvas Tote",
    category: "tote",
    summary:
      "12oz cotton canvas tote with reinforced webbing handles and a flat base — the workhorse of our custom bag line.",
    description:
      "Our heaviest canvas construction uses 12oz (480gsm) cotton canvas, bar-tacked at every stress point and finished with a boxed bottom so the bag stands on its own. Webbing handles are available in 25mm or 38mm, and we can add an internal pocket, zip closure or screen-printed artwork to any run.",
    image_url: "/images/product-canvas-tote.jpg",
    gallery: ["/images/product-canvas-tote.jpg"],
    materials: ["12oz cotton canvas", "Polyester webbing", "Recycled cotton option"],
    sizes: ["38 x 42 cm", "42 x 48 cm", "Custom size available"],
    customizations: ["Screen print", "Embroidery", "Woven label", "Custom colour"],
    moq: 100,
    lead_time_days: 25,
    unit_price: 2.4,
    currency: "USD",
    capacity_per_month: 20000,
    featured: true,
    published: true,
    sort_order: 1,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "seed-rolltop-backpack",
    slug: "roll-top-backpack",
    name: "Roll-Top Backpack",
    category: "backpack",
    summary:
      "Water-resistant roll-top backpack with padded laptop sleeve and adjustable shoulder straps.",
    description:
      "A roll-top closure gives the bag expandable volume without adding hardware. The body is built from 600D water-resistant polyester with a soft EVA back panel, and the laptop compartment is padded and sized to 16-inch devices. Straps, back panel and hardware colour are all customisable.",
    image_url: "/images/product-rolltop-backpack.jpg",
    gallery: ["/images/product-rolltop-backpack.jpg"],
    materials: ["600D water-resistant polyester", "210D lining", "YKK zips"],
    sizes: ["30 x 45 x 15 cm", "Custom size available"],
    customizations: ["Screen print", "Embroidery", "Custom colour", "Custom zip pull"],
    moq: 200,
    lead_time_days: 30,
    unit_price: 5.8,
    currency: "USD",
    capacity_per_month: 15000,
    featured: true,
    published: true,
    sort_order: 2,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "seed-travel-duffel",
    slug: "travel-duffel-bag",
    name: "Travel Duffel Bag",
    category: "duffel",
    summary:
      "30–50L duffel with a wide shoe compartment, trolley sleeve and heavy-duty piping throughout.",
    description:
      "Built for sports and travel programmes, this duffel comes in three volume tiers with a ventilated shoe compartment and a trolley sleeve that can be added as an option. Every seam is bound with heavy-duty piping, and we can apply embroidery, heat transfer or a full-colour sublimation print.",
    image_url: "/images/product-travel-duffel.jpg",
    gallery: ["/images/product-travel-duffel.jpg"],
    materials: ["600D polyester", "Oxford canvas option", "Mesh ventilation"],
    sizes: ["30L", "40L", "50L", "Custom size available"],
    customizations: ["Embroidery", "Heat transfer", "Sublimation print", "Custom colour"],
    moq: 300,
    lead_time_days: 35,
    unit_price: 8.6,
    currency: "USD",
    capacity_per_month: 12000,
    featured: true,
    published: true,
    sort_order: 3,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "seed-laptop-sleeve",
    slug: "felt-laptop-sleeve",
    name: "Felt Laptop Sleeve",
    category: "laptop-bag",
    summary:
      "Recycled felt sleeve with magnetic closure — a low-cost, high-volume branded gift.",
    description:
      "Cut from recycled PET felt, this sleeve runs in eleven laptop sizes from 11 to 16 inches. The magnetic flap closure keeps it flat and the slim profile slides into a backpack without adding bulk. A printed logo on the felt reads clearly even in low-contrast tones.",
    image_url: "/images/product-laptop-sleeve.jpg",
    gallery: ["/images/product-laptop-sleeve.jpg"],
    materials: ["Recycled PET felt", "Magnetic snap"],
    sizes: ["11\"", "12\"", "13\"", "13.3\"", "14\"", "15\"", "16\""],
    customizations: ["Screen print", "Embroidery", "Custom felt colour"],
    moq: 500,
    lead_time_days: 20,
    unit_price: 1.9,
    currency: "USD",
    capacity_per_month: 30000,
    featured: false,
    published: true,
    sort_order: 4,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "seed-cooler-bag",
    slug: "insulated-cooler-backpack",
    name: "Insulated Cooler Backpack",
    category: "cooler-bag",
    summary:
      "PEVA-insulated backpack that holds temperature for 12+ hours — built for delivery and event programmes.",
    description:
      "The body is laminated with 6mm PEVA foam and lined with food-grade PEVA, keeping contents cold for over twelve hours. A leak-resistant zip, bottle pockets and a wipe-clean interior make it a favourite for meal-delivery and promo campaigns. Custom colour and print are included as standard.",
    image_url: "/images/product-cooler-bag.jpg",
    gallery: ["/images/product-cooler-bag.jpg"],
    materials: ["600D polyester shell", "6mm PEVA foam", "Food-grade PEVA liner"],
    sizes: ["32 x 45 x 18 cm", "Custom size available"],
    customizations: ["Screen print", "Heat transfer", "Custom colour"],
    moq: 200,
    lead_time_days: 30,
    unit_price: 11.2,
    currency: "USD",
    capacity_per_month: 10000,
    featured: false,
    published: true,
    sort_order: 5,
    created_at: "2026-01-01T00:00:00.000Z",
  },
];

export const SEED_CATEGORIES: { value: string; label: string }[] = [
  { value: "all", label: "All products" },
  { value: "tote", label: "Tote bags" },
  { value: "backpack", label: "Backpacks" },
  { value: "duffel", label: "Duffel bags" },
  { value: "laptop-bag", label: "Laptop bags" },
  { value: "cooler-bag", label: "Cooler bags" },
  { value: "pouch", label: "Pouches" },
  { value: "eco-bag", label: "Eco bags" },
];

export function toStringArray(value: Json | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

import type { ProformaItem, ProformaStatus } from "@/types/database";

/**
 * Proforma invoice helpers: money formatting, total computation and the
 * status lifecycle.
 *
 * Amounts are stored in currency units (not cents) — `numeric(12, 2)` in
 * Postgres. Every figure shown on the PI is derived from `items` plus
 * `shipping_amount` so the admin preview and the customer-facing document can
 * never disagree.
 */

export const CURRENCY_LABELS: Record<string, string> = {
  usd: "USD",
  eur: "EUR",
  gbp: "GBP",
  cny: "CNY",
};

export const SHIPPING_METHODS = [
  "DDP",
  "FOB",
  "EXW",
  "CIF",
  "DAP",
  "DDU",
  "CFR",
  "CPT",
  "CIP",
  "DPU",
] as const;

export const PAYMENT_TERMS_PRESETS = [
  "30% deposit by T/T, 70% balance before shipment",
  "50% deposit by T/T, 50% balance before shipment",
  "100% payment by T/T before production",
  "30% deposit by T/T, 70% balance by irrevocable L/C at sight",
] as const;

export const DEFAULT_PAYMENT_TERMS = PAYMENT_TERMS_PRESETS[0];

/** Round to two decimals — money arithmetic in floating point drifts. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Format an amount for display. Amounts are plain currency units, so the
 * divisor is 1 (unlike systems that store cents).
 */
export function formatMoney(amount: number, currency = "usd"): string {
  const code = (currency || "usd").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
    }).format(round2(amount));
  } catch {
    return `${code} ${round2(amount).toFixed(2)}`;
  }
}

/** Format a date as "Oct 03, 2026". */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Format a date as "2026-10-03" for `<input type="date">`. */
export function toDateInputValue(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export type PiTotals = {
  subtotal: number;
  total: number;
  deposit: number;
  balance: number;
};

/**
 * Compute the money chain for a PI.
 *
 * deposit = total × deposit_rate %
 * balance = total − deposit
 */
export function computeTotals(
  items: ProformaItem[],
  shippingAmount: number,
  depositRate: number,
): PiTotals {
  const subtotal = round2(
    items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0),
  );
  const total = round2(subtotal + (shippingAmount || 0));
  const deposit = round2((total * (depositRate || 0)) / 100);
  const balance = round2(total - deposit);
  return { subtotal, total, deposit, balance };
}

/** Line total for one item row. */
export function itemTotal(item: ProformaItem): number {
  return round2(item.quantity * item.unit_price);
}

export const PROFORMA_STATUS_LABELS: Record<ProformaStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  partially_paid: "Partially paid",
  paid: "Paid",
  cancelled: "Cancelled",
  expired: "Expired",
};

export const PROFORMA_STATUS_TONES: Record<
  ProformaStatus,
  "neutral" | "info" | "success" | "warning" | "danger"
> = {
  draft: "neutral",
  sent: "info",
  viewed: "info",
  partially_paid: "warning",
  paid: "success",
  cancelled: "danger",
  expired: "neutral",
};

/**
 * Derive the lifecycle status from the money actually received. Called after
 * every payment so the status can never drift from `paid_amount`.
 */
export function deriveStatus(
  current: ProformaStatus,
  paidAmount: number,
  totalAmount: number,
): ProformaStatus {
  if (current === "cancelled" || current === "expired") return current;
  if (totalAmount > 0 && paidAmount >= totalAmount) return "paid";
  if (paidAmount > 0) return "partially_paid";
  if (current === "draft") return "draft";
  return current;
}

/** Random, URL-safe access token for the public PI link. */
export function generateAccessToken(): string {
  const alphabet =
    "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let token = "";
  for (const byte of bytes) {
    token += alphabet[byte % alphabet.length];
  }
  return token;
}

/**
 * Parse the admin's dynamic line-item rows. Items are posted as parallel
 * arrays (`item_description[]`, `item_quantity[]`, …) because a PI can hold
 * an arbitrary number of lines.
 */
export function parseItems(formData: FormData): ProformaItem[] {
  const descriptions = formData.getAll("item_description");
  const materials = formData.getAll("item_material");
  const quantities = formData.getAll("item_quantity");
  const units = formData.getAll("item_unit");
  const prices = formData.getAll("item_unit_price");
  const images = formData.getAll("item_image_url");
  const sizesRaw = formData.getAll("item_sizes");

  const items: ProformaItem[] = [];

  for (let index = 0; index < descriptions.length; index += 1) {
    const description = String(descriptions[index] ?? "").trim();
    const quantity = Number(quantities[index] ?? 0);
    const unitPrice = Number(prices[index] ?? 0);

    if (!description || !Number.isFinite(quantity) || quantity <= 0) continue;
    if (!Number.isFinite(unitPrice) || unitPrice < 0) continue;

    const unit = String(units[index] ?? "").trim() || "pcs";
    const material = String(materials[index] ?? "").trim();
    const imageUrl = String(images[index] ?? "").trim() || null;

    let sizes: { label: string; quantity: number }[] = [];
    const rawSizes = String(sizesRaw[index] ?? "").trim();
    if (rawSizes) {
      // "S x 100, M x 200" → [{ label: "S", quantity: 100 }, …]
      sizes = rawSizes
        .split(",")
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk) => {
          const [label = "", quantity = ""] = chunk.split(/[x×]/i);
          return {
            label: label.trim(),
            quantity: Number(quantity.trim()) || 0,
          };
        })
        .filter((size) => size.label);
    }

    items.push({
      description,
      material,
      quantity,
      unit,
      unit_price: round2(unitPrice),
      image_url: imageUrl,
      sizes,
    });
  }

  return items;
}

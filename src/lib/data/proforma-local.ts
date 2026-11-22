import type {
  ProformaInvoice,
  ProformaItem,
  ProformaPayment,
  ProformaStatus,
} from "@/types/database";
import { computeTotals, deriveStatus, generateAccessToken } from "@/lib/pi";

/**
 * In-memory PI store used when Supabase is not configured.
 *
 * Mirrors the `SEED_PRODUCTS` fallback: it lets the back office and the
 * public invoice page be exercised end-to-end on a fresh clone, without a
 * database. Data lives for the lifetime of the server process only — it is a
 * development aid, never a production store.
 */

let invoices: ProformaInvoice[] = [];
let payments: ProformaPayment[] = [];

function nextPiNumber(): string {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const today = invoices.filter((pi) =>
    pi.created_at.slice(0, 10).replace(/-/g, "") === day,
  );
  return `BF-${day}-${String(today.length + 1).padStart(4, "0")}`;
}

export function localListProformas(): ProformaInvoice[] {
  return [...invoices].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function localGetProformaById(id: string): ProformaInvoice | null {
  return invoices.find((pi) => pi.id === id) ?? null;
}

export function localGetProformaByToken(token: string): ProformaInvoice | null {
  return invoices.find((pi) => pi.access_token === token) ?? null;
}

export function localGetProformaByNumber(piNumber: string): ProformaInvoice | null {
  return invoices.find((pi) => pi.pi_number === piNumber) ?? null;
}

export function localCreateProforma(
  input: {
    inquiry_id?: string | null;
    customer_name: string;
    customer_company?: string | null;
    customer_address?: string | null;
    customer_phone?: string | null;
    customer_email?: string | null;
    currency: string;
    items: ProformaItem[];
    shipping_amount: number;
    deposit_rate: number;
    shipping_method: string;
    payment_terms?: string | null;
    lead_time_days: number;
    valid_until?: string | null;
    status?: ProformaStatus;
    notes?: string | null;
  },
): ProformaInvoice {
  const totals = computeTotals(
    input.items,
    input.shipping_amount,
    input.deposit_rate,
  );
  const now = new Date().toISOString();

  const pi: ProformaInvoice = {
    id: crypto.randomUUID(),
    pi_number: nextPiNumber(),
    access_token: generateAccessToken(),
    inquiry_id: input.inquiry_id ?? null,
    customer_name: input.customer_name,
    customer_company: input.customer_company ?? null,
    customer_address: input.customer_address ?? null,
    customer_phone: input.customer_phone ?? null,
    customer_email: input.customer_email ?? null,
    currency: input.currency,
    items: input.items,
    subtotal: totals.subtotal,
    shipping_amount: input.shipping_amount,
    total_amount: totals.total,
    deposit_rate: input.deposit_rate,
    deposit_amount: totals.deposit,
    paid_amount: 0,
    balance_amount: totals.total,
    shipping_method: input.shipping_method,
    payment_terms: input.payment_terms ?? null,
    lead_time_days: input.lead_time_days,
    valid_until: input.valid_until ?? null,
    status: input.status ?? "draft",
    notes: input.notes ?? null,
    stripe_session_id: null,
    stripe_payment_url: null,
    paid_at: null,
    created_at: now,
    updated_at: now,
  };

  invoices.push(pi);
  return pi;
}

export function localUpdateProforma(
  id: string,
  patch: Partial<ProformaInvoice> & { items?: ProformaItem[] },
): ProformaInvoice | null {
  const existing = localGetProformaById(id);
  if (!existing) return null;

  // Drop undefined keys so a partial patch never wipes a stored value.
  const defined = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  ) as Partial<ProformaInvoice>;

  const items = patch.items ?? existing.items;
  const shipping =
    patch.shipping_amount ?? (Number(existing.shipping_amount) || 0);
  const depositRate = patch.deposit_rate ?? (Number(existing.deposit_rate) || 0);
  const paid = patch.paid_amount ?? (Number(existing.paid_amount) || 0);

  const totals = computeTotals(items, shipping, depositRate);

  const updated: ProformaInvoice = {
    ...existing,
    ...defined,
    items,
    shipping_amount: shipping,
    deposit_rate: depositRate,
    subtotal: totals.subtotal,
    total_amount: totals.total,
    deposit_amount: totals.deposit,
    paid_amount: paid,
    balance_amount: Math.max(totals.total - paid, 0),
    updated_at: new Date().toISOString(),
  };

  invoices = invoices.map((pi) => (pi.id === id ? updated : pi));
  return updated;
}

export function localDeleteProforma(id: string): boolean {
  const before = invoices.length;
  invoices = invoices.filter((pi) => pi.id !== id);
  payments = payments.filter((payment) => payment.pi_id !== id);
  return invoices.length < before;
}

export function localListPayments(piId: string): ProformaPayment[] {
  return payments
    .filter((payment) => payment.pi_id === piId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function localRecordPayment(input: {
  piId: string;
  amount: number;
  currency: string;
  method: "stripe" | "wire" | "other";
  status: "paid" | "pending" | "failed" | "refunded";
  stripeSessionId?: string | null;
  stripePaymentIntent?: string | null;
}): ProformaInvoice | null {
  const pi = localGetProformaById(input.piId);
  if (!pi) return null;

  if (
    input.stripeSessionId &&
    payments.some((payment) => payment.stripe_session_id === input.stripeSessionId)
  ) {
    return pi;
  }

  const now = new Date().toISOString();
  payments.push({
    id: crypto.randomUUID(),
    pi_id: input.piId,
    amount: input.amount,
    currency: input.currency,
    method: input.method,
    status: input.status,
    stripe_session_id: input.stripeSessionId ?? null,
    stripe_payment_intent: input.stripePaymentIntent ?? null,
    paid_at: input.status === "paid" ? now : null,
    created_at: now,
  });

  const paid = payments
    .filter(
      (payment) =>
        payment.pi_id === input.piId && payment.status === "paid",
    )
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const status = deriveStatus(pi.status, paid, Number(pi.total_amount));
  const balance = Math.max(0, Number(pi.total_amount) - paid);

  return localUpdateProforma(input.piId, {
    paid_amount: paid,
    balance_amount: balance,
    status,
    paid_at: status === "paid" ? now : pi.paid_at,
  });
}

export function localMarkProformaViewed(id: string): void {
  const pi = localGetProformaById(id);
  if (!pi || pi.status !== "sent") return;
  localUpdateProforma(id, { status: "viewed" });
}

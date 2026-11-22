import { isSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { computeTotals, deriveStatus, generateAccessToken } from "@/lib/pi";
import {
  localCreateProforma,
  localDeleteProforma,
  localGetProformaById,
  localGetProformaByNumber,
  localGetProformaByToken,
  localListPayments,
  localListProformas,
  localMarkProformaViewed,
  localRecordPayment,
  localUpdateProforma,
} from "@/lib/data/proforma-local";
import type {
  ProformaInvoice,
  ProformaItem,
  ProformaPayment,
  ProformaStatus,
} from "@/types/database";

/**
 * Proforma invoice data access.
 *
 * The `proforma_invoices` / `proforma_payments` tables are RLS deny-all, so
 * every read and write goes through the service-role client on the server.
 * The public PI page resolves a document by its `access_token`, which is a
 * 32-character random string — unguessable, and never derived from the PI
 * number.
 */

export type ProformaInput = {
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
};

function isConfigured(): boolean {
  return isSupabaseConfigured() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Every PI, newest first. */
export async function listProformas(): Promise<ProformaInvoice[]> {
  if (!isConfigured()) return localListProformas();

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("proforma_invoices")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[proforma] list failed:", error.message);
    return [];
  }

  return (data ?? []) as ProformaInvoice[];
}

/** One PI by its internal id. */
export async function getProformaById(
  id: string,
): Promise<ProformaInvoice | null> {
  if (!isConfigured()) return localGetProformaById(id);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("proforma_invoices")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[proforma] lookup by id failed:", error.message);
    return null;
  }

  return (data as ProformaInvoice | null) ?? null;
}

/** One PI by its public access token — used by the customer-facing page. */
export async function getProformaByToken(
  token: string,
): Promise<ProformaInvoice | null> {
  if (!isConfigured()) return localGetProformaByToken(token);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("proforma_invoices")
    .select("*")
    .eq("access_token", token)
    .maybeSingle();

  if (error) {
    console.error("[proforma] lookup by token failed:", error.message);
    return null;
  }

  return (data as ProformaInvoice | null) ?? null;
}

/** One PI by its human-facing number, e.g. "BF-20261103-0001". */
export async function getProformaByNumber(
  piNumber: string,
): Promise<ProformaInvoice | null> {
  if (!isConfigured()) return localGetProformaByNumber(piNumber);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("proforma_invoices")
    .select("*")
    .eq("pi_number", piNumber)
    .maybeSingle();

  if (error) {
    console.error("[proforma] lookup by number failed:", error.message);
    return null;
  }

  return (data as ProformaInvoice | null) ?? null;
}

/** Create a PI. Numbers and tokens are assigned server-side. */
export async function createProforma(
  input: ProformaInput,
): Promise<ProformaInvoice | null> {
  if (!isConfigured()) return localCreateProforma(input);

  const supabase = createAdminClient();

  const totals = computeTotals(
    input.items,
    input.shipping_amount,
    input.deposit_rate,
  );

  const { data: piNumber, error: numberError } = await supabase.rpc(
    "next_pi_number",
  );
  if (numberError) {
    console.error("[proforma] next_pi_number failed:", numberError.message);
    return null;
  }

  const payload = {
    pi_number: piNumber as string,
    access_token: generateAccessToken(),
    inquiry_id: input.inquiry_id ?? null,
    customer_name: input.customer_name,
    customer_company: input.customer_company || null,
    customer_address: input.customer_address || null,
    customer_phone: input.customer_phone || null,
    customer_email: input.customer_email || null,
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
    payment_terms: input.payment_terms || null,
    lead_time_days: input.lead_time_days,
    valid_until: input.valid_until || null,
    status: input.status ?? "draft",
    notes: input.notes || null,
  };

  const { data, error } = await supabase
    .from("proforma_invoices")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    console.error("[proforma] insert failed:", error.message);
    return null;
  }

  return data as ProformaInvoice;
}

/** Patch an existing PI. Money fields are recomputed from the items. */
export async function updateProforma(
  id: string,
  patch: Partial<ProformaInput> & { status?: ProformaStatus },
): Promise<ProformaInvoice | null> {
  const update: Partial<ProformaInvoice> = {};

  if (patch.customer_name !== undefined) update.customer_name = patch.customer_name;
  if (patch.customer_company !== undefined) {
    update.customer_company = patch.customer_company || null;
  }
  if (patch.customer_address !== undefined) {
    update.customer_address = patch.customer_address || null;
  }
  if (patch.customer_phone !== undefined) {
    update.customer_phone = patch.customer_phone || null;
  }
  if (patch.customer_email !== undefined) {
    update.customer_email = patch.customer_email || null;
  }
  if (patch.currency !== undefined) update.currency = patch.currency;
  if (patch.shipping_method !== undefined) {
    update.shipping_method = patch.shipping_method;
  }
  if (patch.payment_terms !== undefined) {
    update.payment_terms = patch.payment_terms || null;
  }
  if (patch.lead_time_days !== undefined) {
    update.lead_time_days = patch.lead_time_days;
  }
  if (patch.valid_until !== undefined) {
    update.valid_until = patch.valid_until || null;
  }
  if (patch.notes !== undefined) update.notes = patch.notes || null;
  if (patch.status !== undefined) update.status = patch.status;

  if (
    patch.items !== undefined ||
    patch.shipping_amount !== undefined ||
    patch.deposit_rate !== undefined
  ) {
    const existing = await getProformaById(id);
    if (!existing) return null;

    const items = patch.items ?? existing.items;
    const shipping =
      patch.shipping_amount ?? (Number(existing.shipping_amount) || 0);
    const depositRate = patch.deposit_rate ?? (Number(existing.deposit_rate) || 0);
    const paid = Number(existing.paid_amount) || 0;

    const totals = computeTotals(items, shipping, depositRate);
    update.items = items;
    update.shipping_amount = shipping;
    update.deposit_rate = depositRate;
    update.subtotal = totals.subtotal;
    update.total_amount = totals.total;
    update.deposit_amount = totals.deposit;
    update.balance_amount = Math.max(totals.total - paid, 0);
  }

  if (!isConfigured()) return localUpdateProforma(id, update);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("proforma_invoices")
    .update(update)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("[proforma] update failed:", error.message);
    return null;
  }

  return data as ProformaInvoice;
}

/** Delete a PI and its payments. */
export async function deleteProforma(id: string): Promise<boolean> {
  if (!isConfigured()) return localDeleteProforma(id);

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("proforma_invoices")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[proforma] delete failed:", error.message);
    return false;
  }
  return true;
}

/** Payments recorded against a PI, newest first. */
export async function listProformaPayments(
  piId: string,
): Promise<ProformaPayment[]> {
  if (!isConfigured()) return localListPayments(piId);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("proforma_payments")
    .select("*")
    .eq("pi_id", piId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[proforma] payments query failed:", error.message);
    return [];
  }

  return (data ?? []) as ProformaPayment[];
}

/**
 * Record a payment against a PI and roll the invoice forward.
 *
 * `paid_amount` is recomputed from the sum of successful payments so it can
 * never drift from the ledger. The lifecycle status is derived from the new
 * total.
 *
 * Recording is idempotent per Stripe session — Stripe retries webhooks, and a
 * retry must not inflate the paid amount.
 */
export async function recordPayment(input: {
  piId: string;
  amount: number;
  currency: string;
  method: ProformaPayment["method"];
  status: ProformaPayment["status"];
  stripeSessionId?: string | null;
  stripePaymentIntent?: string | null;
}): Promise<ProformaInvoice | null> {
  if (!isConfigured()) return localRecordPayment(input);

  const supabase = createAdminClient();

  if (input.stripeSessionId) {
    const { data: existing } = await supabase
      .from("proforma_payments")
      .select("id")
      .eq("stripe_session_id", input.stripeSessionId)
      .maybeSingle();

    if (existing) {
      console.log(
        "[proforma] payment already recorded for session:",
        input.stripeSessionId,
      );
      return getProformaById(input.piId);
    }
  }

  const { error: insertError } = await supabase.from("proforma_payments").insert({
    pi_id: input.piId,
    amount: input.amount,
    currency: input.currency,
    method: input.method,
    status: input.status,
    stripe_session_id: input.stripeSessionId ?? null,
    stripe_payment_intent: input.stripePaymentIntent ?? null,
    paid_at: input.status === "paid" ? new Date().toISOString() : null,
  });

  if (insertError) {
    console.error("[proforma] payment insert failed:", insertError.message);
    return null;
  }

  const pi = await getProformaById(input.piId);
  if (!pi) return null;

  const { data: paidRows, error: sumError } = await supabase
    .from("proforma_payments")
    .select("amount")
    .eq("pi_id", input.piId)
    .eq("status", "paid");

  if (sumError) {
    console.error("[proforma] payment sum failed:", sumError.message);
    return pi;
  }

  const paidAmount = (paidRows ?? []).reduce(
    (sum, row) => sum + Number(row.amount),
    0,
  );

  const status = deriveStatus(
    pi.status,
    paidAmount,
    Number(pi.total_amount),
  );

  const { data, error } = await supabase
    .from("proforma_invoices")
    .update({
      paid_amount: paidAmount,
      balance_amount: Math.max(Number(pi.total_amount) - paidAmount, 0),
      status,
      paid_at: status === "paid" ? (pi.paid_at ?? new Date().toISOString()) : null,
      stripe_session_id: input.stripeSessionId ?? pi.stripe_session_id,
    })
    .eq("id", input.piId)
    .select("*")
    .single();

  if (error) {
    console.error("[proforma] status update failed:", error.message);
    return pi;
  }

  return data as ProformaInvoice;
}

/**
 * Mark a PI as seen the first time the customer opens it. Drafts and
 * cancelled invoices are left alone.
 */
export async function markProformaViewed(id: string): Promise<void> {
  if (!isConfigured()) {
    localMarkProformaViewed(id);
    return;
  }

  const supabase = createAdminClient();
  const pi = await getProformaById(id);
  if (!pi || pi.status !== "sent") return;

  await supabase
    .from("proforma_invoices")
    .update({ status: "viewed" })
    .eq("id", id);
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createAdminSession,
  destroyAdminSession,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import {
  createProforma,
  deleteProforma,
  recordPayment,
  updateProforma,
} from "@/lib/data/proforma";
import { deleteBankAccount, upsertBankAccount } from "@/lib/data/bank-accounts";
import { parseItems } from "@/lib/pi";
import type { ProformaStatus } from "@/types/database";
import type { BankAccountDetails } from "@/lib/bank-accounts";

/**
 * Server actions for the PI back office.
 *
 * Every action re-checks the admin session — the pages are gated too, but a
 * server action is its own entry point and must not rely on the page guard.
 */

async function requireAdmin(): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    throw new Error("Not signed in.");
  }
}

export type AdminFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

/* ------------------------------------------------------------------ auth */

export async function signIn(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const password = String(formData.get("password") ?? "");

  if (!verifyAdminPassword(password)) {
    return { status: "error", message: "Incorrect passphrase." };
  }

  await createAdminSession();
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

/* -------------------------------------------------------------- proforma */

export async function createPiAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const customerName = String(formData.get("customer_name") ?? "").trim();
  if (!customerName) {
    return { status: "error", message: "Customer name is required." };
  }

  const items = parseItems(formData);
  if (items.length === 0) {
    return {
      status: "error",
      message: "Add at least one line item with a description and quantity.",
    };
  }

  const pi = await createProforma({
    inquiry_id: String(formData.get("inquiry_id") ?? "").trim() || null,
    customer_name: customerName,
    customer_company: String(formData.get("customer_company") ?? "").trim(),
    customer_address: String(formData.get("customer_address") ?? "").trim(),
    customer_phone: String(formData.get("customer_phone") ?? "").trim(),
    customer_email: String(formData.get("customer_email") ?? "").trim(),
    currency: String(formData.get("currency") ?? "usd").toLowerCase(),
    items,
    shipping_amount: Number(formData.get("shipping_amount") ?? 0) || 0,
    deposit_rate: Number(formData.get("deposit_rate") ?? 30) || 0,
    shipping_method: String(formData.get("shipping_method") ?? "FOB"),
    payment_terms: String(formData.get("payment_terms") ?? "").trim(),
    lead_time_days: Number(formData.get("lead_time_days") ?? 30) || 30,
    valid_until: String(formData.get("valid_until") ?? "").trim() || null,
    status: (String(formData.get("status") ?? "draft") as ProformaStatus) || "draft",
    notes: String(formData.get("notes") ?? "").trim(),
  });

  if (!pi) {
    return {
      status: "error",
      message:
        "Could not save the invoice. Check that Supabase is configured and the schema has been applied.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/proformas");
  redirect(`/admin/proformas/${pi.id}`);
}

export async function updatePiAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return { status: "error", message: "Missing invoice id." };

  const items = parseItems(formData);
  if (items.length === 0) {
    return {
      status: "error",
      message: "Add at least one line item with a description and quantity.",
    };
  }

  const pi = await updateProforma(id, {
    customer_name: String(formData.get("customer_name") ?? "").trim(),
    customer_company: String(formData.get("customer_company") ?? "").trim(),
    customer_address: String(formData.get("customer_address") ?? "").trim(),
    customer_phone: String(formData.get("customer_phone") ?? "").trim(),
    customer_email: String(formData.get("customer_email") ?? "").trim(),
    currency: String(formData.get("currency") ?? "usd").toLowerCase(),
    items,
    shipping_amount: Number(formData.get("shipping_amount") ?? 0) || 0,
    deposit_rate: Number(formData.get("deposit_rate") ?? 30) || 0,
    shipping_method: String(formData.get("shipping_method") ?? "FOB"),
    payment_terms: String(formData.get("payment_terms") ?? "").trim(),
    lead_time_days: Number(formData.get("lead_time_days") ?? 30) || 30,
    valid_until: String(formData.get("valid_until") ?? "").trim() || null,
    status: String(formData.get("status") ?? "draft") as ProformaStatus,
    notes: String(formData.get("notes") ?? "").trim(),
  });

  if (!pi) {
    return { status: "error", message: "Could not save the invoice." };
  }

  revalidatePath("/admin/proformas");
  revalidatePath(`/admin/proformas/${id}`);
  return { status: "success", message: "Invoice saved." };
}

export async function deletePiAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (id) await deleteProforma(id);

  revalidatePath("/admin/proformas");
  redirect("/admin/proformas");
}

export async function setPiStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ProformaStatus;
  if (!id || !status) return;

  await updateProforma(id, { status });
  revalidatePath("/admin/proformas");
  revalidatePath(`/admin/proformas/${id}`);
}

export async function recordManualPaymentAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const piId = String(formData.get("pi_id") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const currency = String(formData.get("currency") ?? "usd").toLowerCase();
  const method = String(formData.get("method") ?? "wire");

  if (!piId || !Number.isFinite(amount) || amount <= 0) return;

  await recordPayment({
    piId,
    amount,
    currency,
    method: method === "other" ? "other" : "wire",
    status: "paid",
  });

  revalidatePath(`/admin/proformas/${piId}`);
  revalidatePath("/admin/proformas");
}

/* ---------------------------------------------------------- bank accounts */

export async function saveBankAccountAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const currency = String(formData.get("currency") ?? "")
    .trim()
    .toLowerCase();
  const beneficiary = String(formData.get("beneficiary") ?? "").trim();
  const account = String(formData.get("account") ?? "").trim();
  const swift = String(formData.get("swift") ?? "").trim();

  const errors: string[] = [];
  if (!currency) errors.push("Currency is required.");
  if (!beneficiary) errors.push("Beneficiary is required.");
  if (!account) errors.push("Account number is required.");
  if (!swift) errors.push("SWIFT code is required.");
  if (errors.length > 0) {
    return { status: "error", message: errors.join(" ") };
  }

  const account_payload: BankAccountDetails = {
    currency,
    label: String(formData.get("label") ?? "").trim() || currency.toUpperCase(),
    symbol: String(formData.get("symbol") ?? "").trim() || currency.toUpperCase(),
    beneficiary,
    companyAddress: String(formData.get("company_address") ?? "").trim(),
    bankName: String(formData.get("bank_name") ?? "").trim(),
    account,
    swift,
    bankAddress: String(formData.get("bank_address") ?? "").trim(),
    iban: String(formData.get("iban") ?? "").trim() || null,
    bankCountry: String(formData.get("bank_country") ?? "").trim() || null,
    routingNumber: String(formData.get("routing_number") ?? "").trim() || null,
    cnaps: String(formData.get("cnaps") ?? "").trim() || null,
    intermediaryBank: String(formData.get("intermediary_bank") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  };

  const saved = await upsertBankAccount(account_payload);
  if (!saved) {
    return { status: "error", message: "Could not save the bank account." };
  }

  revalidatePath("/admin/bank-accounts");
  return { status: "success", message: `Saved the ${currency.toUpperCase()} account.` };
}

export async function deleteBankAccountAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const currency = String(formData.get("currency") ?? "");
  if (currency) await deleteBankAccount(currency);

  revalidatePath("/admin/bank-accounts");
}

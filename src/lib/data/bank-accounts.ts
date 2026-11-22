import { isSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import type { BankAccount as BankAccountRow } from "@/types/database";
import {
  bankAccountFromRow,
  BANK_ACCOUNTS,
  type BankAccountDetails,
  type SupportedCurrency,
} from "@/lib/bank-accounts";

/**
 * Bank account reads.
 *
 * The `bank_accounts` table is RLS deny-all, so every read goes through the
 * service-role client. When Supabase is not configured the bundled reference
 * accounts are returned instead so local previews still render a bank block.
 */

/** All accounts, ordered by the canonical currency order. */
export async function getBankAccounts(): Promise<BankAccountDetails[]> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return Object.values(BANK_ACCOUNTS);
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bank_accounts")
    .select("*")
    .order("currency", { ascending: true });

  if (error) {
    console.error("[bank-accounts] query failed:", error.message);
    return Object.values(BANK_ACCOUNTS);
  }

  const rows = (data ?? []) as unknown as BankAccountRow[];
  if (rows.length === 0) return Object.values(BANK_ACCOUNTS);

  return rows.map((row) => bankAccountFromRow(row, row.currency));
}

/** The account for one currency, falling back to the bundled reference data. */
export async function getBankAccountByCurrency(
  currency: string,
): Promise<BankAccountDetails> {
  const accounts = await getBankAccounts();
  const key = (currency || "usd").toLowerCase() as SupportedCurrency;
  return (
    accounts.find((account) => account.currency.toLowerCase() === key) ??
    bankAccountFromRow(null, key)
  );
}

/** Create or update one account. Returns the saved row. */
export async function upsertBankAccount(
  account: BankAccountDetails,
): Promise<BankAccountDetails | null> {
  const supabase = createAdminClient();
  const payload = {
    currency: account.currency,
    label: account.label,
    symbol: account.symbol,
    beneficiary: account.beneficiary,
    company_address: account.companyAddress,
    bank_name: account.bankName,
    account: account.account,
    swift: account.swift,
    bank_address: account.bankAddress,
    iban: account.iban ?? null,
    bank_country: account.bankCountry ?? null,
    routing_number: account.routingNumber ?? null,
    cnaps: account.cnaps ?? null,
    intermediary_bank: account.intermediaryBank ?? null,
    notes: account.notes ?? null,
  };

  const { data, error } = await supabase
    .from("bank_accounts")
    .upsert(payload, { onConflict: "currency" })
    .select("*")
    .single();

  if (error) {
    console.error("[bank-accounts] upsert failed:", error.message);
    return null;
  }

  return bankAccountFromRow(data as BankAccountRow | null, account.currency);
}

/** Delete one account by currency. */
export async function deleteBankAccount(currency: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("bank_accounts")
    .delete()
    .eq("currency", currency);

  if (error) {
    console.error("[bank-accounts] delete failed:", error.message);
    return false;
  }
  return true;
}

import type { BankAccount as BankAccountRow } from "@/types/database";

/**
 * Receiving accounts for proforma invoices.
 *
 * These are the group's existing corporate bank accounts — the same ones the
 * sister site uses — so a customer wiring money does not need a different
 * account depending on which site they ordered through. One row per
 * currency; the currency is the natural key and matches
 * `proforma_invoices.currency`.
 *
 * The same values are seeded into the `bank_accounts` table by
 * `supabase/schema.sql`. The table is the source of truth at runtime (the
 * admin UI can edit a row); this module is the fallback used when Supabase
 * is not configured, plus the currency metadata the rest of the app needs.
 */

export const SUPPORTED_CURRENCIES = ["usd", "eur", "gbp", "cny"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

/**
 * The camelCase shape used across the app. The database row uses snake_case
 * — see `bankAccountFromRow` for the conversion.
 */
export type BankAccountDetails = {
  /** ISO 4217 code in lowercase, matching `proforma_invoices.currency`. */
  currency: string;
  /** Display label, e.g. "USD — US Dollar". */
  label: string;
  /** Symbol shown next to amounts on the PI. */
  symbol: string;
  /** Account holder name — must match the bank's records exactly. */
  beneficiary: string;
  /** Account holder registered address. */
  companyAddress: string;
  /** Receiving bank full name. */
  bankName: string;
  /** Account number or IBAN. */
  account: string;
  /** SWIFT / BIC code. */
  swift: string;
  /** Receiving bank branch address. */
  bankAddress: string;
  /** IBAN, when the corridor requires a separate field. */
  iban?: string | null;
  /** ISO-3166-1 alpha-2 country of the receiving bank. */
  bankCountry?: string | null;
  /** US routing / ABA number. */
  routingNumber?: string | null;
  /** China CNAPS code for domestic CNY wires. */
  cnaps?: string | null;
  /** Intermediary bank, when the corridor requires one. */
  intermediaryBank?: string | null;
  /** Customer-facing reminder printed under the bank block. */
  notes?: string | null;
};

export const BANK_ACCOUNTS: Record<SupportedCurrency, BankAccountDetails> = {
  usd: {
    currency: "usd",
    label: "USD — US Dollar",
    symbol: "$",
    beneficiary: "YIWU HOMEDORM COMMODITY MANUFACTURING CO.,LTD",
    companyAddress: "2nd Floor, No.11 Anshang Road, Yiwu City, China",
    bankName: "JPMorgan Chase Bank, N.A. New York Branch",
    account: "30000005242662",
    swift: "CHASUS33",
    bankAddress: "270 Park Ave. New York, NY 10017",
    iban: null,
    bankCountry: "US",
    routingNumber: "028000024(ACH) / 021000021(WIRE)",
    cnaps: null,
    intermediaryBank: null,
    notes: "Add reference: PI number in the wire reference.",
  },
  eur: {
    currency: "eur",
    label: "EUR — Euro",
    symbol: "€",
    beneficiary: "YIWU HOMEDORM COMMODITY MANUFACTURING CO.,LTD",
    companyAddress: "2nd Floor, No.11 Anshang Road, Yiwu City, China",
    bankName: "World First Netherlands B.V.",
    account: "NL39WOFT2010007024",
    swift: "WOFTNL22",
    bankAddress: "Herengract 448, Amsterdam, 1017 CA, Netherlands",
    iban: "NL39WOFT2010007024",
    bankCountry: "NL",
    routingNumber: null,
    cnaps: null,
    intermediaryBank: null,
    notes: "EUR wires may route via intermediary bank. Sender's bank may charge a fee; we receive net only.",
  },
  gbp: {
    currency: "gbp",
    label: "GBP — British Pound",
    symbol: "£",
    beneficiary: "YIWU HOMEDORM COMMODITY MANUFACTURING CO.,LTD",
    companyAddress:
      "2nd Floor, No.11 Anshang Road, Yiwu City, Jinhua, Zhejiang Province, China",
    bankName: "Agricultural Bank of China, Zhejiang Branch",
    account: "19648014040108531",
    swift: "ABOCCNBJ110",
    bankAddress:
      "No. 181 Binwang Road, Yiwu City, Jinhua, Zhejiang Province, China",
    iban: null,
    bankCountry: "CN",
    routingNumber: null,
    cnaps: null,
    intermediaryBank: null,
    notes: "GBP wires via SWIFT; please add PI number in the wire reference.",
  },
  cny: {
    currency: "cny",
    label: "CNY — Chinese Yuan (RMB)",
    symbol: "¥",
    beneficiary: "义乌市好梦家居用品制造有限公司",
    companyAddress: "浙江省义乌市安商路11号二楼",
    bankName: "中国农业银行浙江省分行",
    account: "19648014040108531",
    swift: "ABOCCNBJ110",
    bankAddress: "浙江省金华市义乌市宾王路181号",
    iban: null,
    bankCountry: "CN",
    routingNumber: null,
    cnaps: "103338671188",
    intermediaryBank: null,
    notes: "国内人民币电汇请使用CNAPS代码103338671188。",
  },
};

/**
 * Resolve the account for a currency. Unknown currencies fall back to USD so
 * a PI always renders a usable bank block.
 */
export function getBankAccount(
  currency: string | null | undefined,
): BankAccountDetails {
  const key = (currency ?? "usd").toLowerCase() as SupportedCurrency;
  return BANK_ACCOUNTS[key] ?? BANK_ACCOUNTS.usd;
}

/**
 * Convert a database row into the shape used across the app. A missing row
 * falls back to the bundled reference account for that currency.
 */
export function bankAccountFromRow(
  row: BankAccountRow | null | undefined,
  currency: string,
): BankAccountDetails {
  const fallback = getBankAccount(currency);
  if (!row) return fallback;
  return {
    currency: row.currency,
    label: row.label,
    symbol: row.symbol,
    beneficiary: row.beneficiary,
    companyAddress: row.company_address,
    bankName: row.bank_name,
    account: row.account,
    swift: row.swift,
    bankAddress: row.bank_address,
    iban: row.iban ?? null,
    bankCountry: row.bank_country ?? null,
    routingNumber: row.routing_number ?? null,
    cnaps: row.cnaps ?? null,
    intermediaryBank: row.intermediary_bank ?? null,
    notes: row.notes ?? null,
  };
}

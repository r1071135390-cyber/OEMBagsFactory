"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveBankAccountAction } from "@/app/admin/actions";
import type { AdminFormState } from "@/app/admin/actions";
import type { BankAccountDetails } from "@/lib/bank-accounts";

const INITIAL_STATE: AdminFormState = { status: "idle", message: "" };

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "Saving…" : "Save account"}
    </button>
  );
}

/**
 * Editable receiving account for one currency. The currency is the natural
 * key — the PI document prints the block that matches its invoice currency.
 */
export function BankAccountEditor({ account }: { account: BankAccountDetails }) {
  const [state, formAction] = useActionState(saveBankAccountAction, INITIAL_STATE);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="currency" value={account.currency} />

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
          {account.label}
        </h2>
        <span className="rounded-md bg-surface-alt px-2.5 py-1 font-mono text-xs text-muted">
          {account.currency.toUpperCase()}
        </span>
      </div>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
        >
          {state.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor={`label_${account.currency}`}>
            Label
          </label>
          <input
            id={`label_${account.currency}`}
            name="label"
            className="field-input"
            defaultValue={account.label}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`symbol_${account.currency}`}>
            Symbol
          </label>
          <input
            id={`symbol_${account.currency}`}
            name="symbol"
            className="field-input"
            defaultValue={account.symbol}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`bank_country_${account.currency}`}>
            Bank country
          </label>
          <input
            id={`bank_country_${account.currency}`}
            name="bank_country"
            className="field-input"
            defaultValue={account.bankCountry ?? ""}
            placeholder="US"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            className="field-label"
            htmlFor={`beneficiary_${account.currency}`}
          >
            Beneficiary *
          </label>
          <input
            id={`beneficiary_${account.currency}`}
            name="beneficiary"
            className="field-input"
            defaultValue={account.beneficiary}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label
            className="field-label"
            htmlFor={`company_address_${account.currency}`}
          >
            Beneficiary address
          </label>
          <textarea
            id={`company_address_${account.currency}`}
            name="company_address"
            rows={2}
            className="field-input resize-y"
            defaultValue={account.companyAddress}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor={`bank_name_${account.currency}`}>
            Bank name
          </label>
          <input
            id={`bank_name_${account.currency}`}
            name="bank_name"
            className="field-input"
            defaultValue={account.bankName}
          />
        </div>
        <div>
          <label
            className="field-label"
            htmlFor={`account_${account.currency}`}
          >
            Account number / IBAN *
          </label>
          <input
            id={`account_${account.currency}`}
            name="account"
            className="field-input font-mono text-sm"
            defaultValue={account.account}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`swift_${account.currency}`}>
            SWIFT / BIC *
          </label>
          <input
            id={`swift_${account.currency}`}
            name="swift"
            className="field-input font-mono text-sm"
            defaultValue={account.swift}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label
            className="field-label"
            htmlFor={`bank_address_${account.currency}`}
          >
            Bank address
          </label>
          <textarea
            id={`bank_address_${account.currency}`}
            name="bank_address"
            rows={2}
            className="field-input resize-y"
            defaultValue={account.bankAddress}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`iban_${account.currency}`}>
            IBAN
          </label>
          <input
            id={`iban_${account.currency}`}
            name="iban"
            className="field-input font-mono text-sm"
            defaultValue={account.iban ?? ""}
          />
        </div>
        <div>
          <label
            className="field-label"
            htmlFor={`routing_number_${account.currency}`}
          >
            Routing / ABA
          </label>
          <input
            id={`routing_number_${account.currency}`}
            name="routing_number"
            className="field-input font-mono text-sm"
            defaultValue={account.routingNumber ?? ""}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`cnaps_${account.currency}`}>
            CNAPS
          </label>
          <input
            id={`cnaps_${account.currency}`}
            name="cnaps"
            className="field-input font-mono text-sm"
            defaultValue={account.cnaps ?? ""}
          />
        </div>
        <div>
          <label
            className="field-label"
            htmlFor={`intermediary_bank_${account.currency}`}
          >
            Intermediary bank
          </label>
          <input
            id={`intermediary_bank_${account.currency}`}
            name="intermediary_bank"
            className="field-input"
            defaultValue={account.intermediaryBank ?? ""}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor={`notes_${account.currency}`}>
            Customer note printed under the bank block
          </label>
          <textarea
            id={`notes_${account.currency}`}
            name="notes"
            rows={2}
            className="field-input resize-y"
            defaultValue={account.notes ?? ""}
          />
        </div>
      </div>

      <SaveButton />
    </form>
  );
}

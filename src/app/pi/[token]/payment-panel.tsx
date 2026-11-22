"use client";

import { useEffect, useState, useTransition } from "react";
import { startPayment, markPiViewed } from "../actions";
import { formatMoney } from "@/lib/pi";

/**
 * Customer-facing payment controls.
 *
 * The card button hands off to Stripe Checkout; the bank transfer details
 * live inside the printed document itself so the two never drift apart.
 */
export function PaymentPanel({
  piId,
  token,
  currency,
  depositAmount,
  balanceAmount,
  paidAmount,
  depositRate,
  status,
  paymentResult,
}: {
  piId: string;
  token: string;
  currency: string;
  depositAmount: number;
  balanceAmount: number;
  paidAmount: number;
  depositRate: number;
  status: string;
  paymentResult: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "sent") {
      void markPiViewed(token);
    }
  }, [status, token]);

  const settled =
    status === "paid" ||
    status === "cancelled" ||
    status === "expired";

  const depositOutstanding = depositAmount - paidAmount;
  const kind: "deposit" | "balance" =
    depositOutstanding > 0.005 ? "deposit" : "balance";

  const amountDue =
    kind === "deposit" ? depositOutstanding : balanceAmount;

  function pay() {
    setError(null);
    startTransition(async () => {
      const result = await startPayment({ piId, kind });
      if (result.url) {
        window.location.href = result.url;
        return;
      }
      setError(result.error ?? "Could not start the payment.");
    });
  }

  if (settled) {
    return (
      <div className="rounded-xl border border-line bg-white p-5">
        <p className="text-sm font-semibold text-ink">
          {status === "paid"
            ? "Payment received in full — thank you."
            : "This invoice is closed. Please contact us if you need a revision."}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {kind === "deposit"
              ? `Deposit due (${depositRate}%)`
              : "Balance due"}
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-ink">
            {formatMoney(amountDue, currency)}
          </p>
        </div>
        <button
          type="button"
          onClick={pay}
          disabled={pending || amountDue <= 0}
          className="btn btn-primary"
        >
          {pending ? "Opening checkout…" : "Pay by card"}
        </button>
      </div>

      {paymentResult === "success" && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          Payment received. We are confirming it on our side — this page
          refreshes as soon as the invoice is updated.
        </p>
      )}

      {paymentResult === "cancelled" && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          Payment was cancelled. You can start it again below.
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Prefer a bank transfer? Use the account details in the document below
        and quote the invoice number as the payment reference.
      </p>
    </div>
  );
}

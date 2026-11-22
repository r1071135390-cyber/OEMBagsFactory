import Link from "next/link";
import { notFound } from "next/navigation";
import { getProformaById, listProformaPayments } from "@/lib/data/proforma";
import { formatMoney, formatDate, PROFORMA_STATUS_LABELS } from "@/lib/pi";
import { siteUrl } from "@/lib/env";
import { PiForm } from "@/components/admin/pi-form";
import { CopyLinkButton } from "@/components/admin/copy-link-button";
import {
  deletePiAction,
  recordManualPaymentAction,
  setPiStatusAction,
  updatePiAction,
} from "../../../actions";
import type { ProformaStatus } from "@/types/database";

export const metadata = {
  title: "Edit proforma invoice",
};

const STATUS_OPTIONS: ProformaStatus[] = [
  "draft",
  "sent",
  "viewed",
  "partially_paid",
  "paid",
  "cancelled",
  "expired",
];

export default async function EditProformaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pi = await getProformaById(id);
  if (!pi) notFound();

  const payments = await listProformaPayments(pi.id);
  const publicUrl = `${siteUrl}/pi/${pi.access_token}`;
  const balance = Number(pi.balance_amount) || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-muted">{pi.pi_number}</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {pi.customer_name}
            {pi.customer_company ? ` · ${pi.customer_company}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {PROFORMA_STATUS_LABELS[pi.status]} · total{" "}
            {formatMoney(Number(pi.total_amount) || 0, pi.currency)} · paid{" "}
            {formatMoney(Number(pi.paid_amount) || 0, pi.currency)} · balance{" "}
            {formatMoney(balance, pi.currency)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin/proformas" className="btn">
            Back to list
          </Link>
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="btn"
          >
            Open customer link
          </a>
        </div>
      </div>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
          Customer link
        </h2>
        <p className="mt-2 text-sm text-muted">
          Share this unguessable link with the customer. It opens the printable
          invoice with the bank details and the payment button.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <code className="rounded-md bg-surface-alt px-3 py-2 font-mono text-xs text-ink">
            {publicUrl}
          </code>
          <CopyLinkButton url={publicUrl} />
        </div>
        <p className="mt-3 text-xs text-muted">
          Created {formatDate(pi.created_at)}
          {pi.valid_until ? ` · valid until ${formatDate(pi.valid_until)}` : ""}
          {pi.paid_at ? ` · settled ${formatDate(pi.paid_at)}` : ""}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <PiForm action={updatePiAction} pi={pi} />

        <div className="space-y-6">
          <section className="rounded-xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
              Status
            </h2>
            <form action={setPiStatusAction} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={pi.id} />
              <select name="status" className="field-input" defaultValue={pi.status}>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {PROFORMA_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary w-full">
                Update status
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
              Record an offline payment
            </h2>
            <p className="mt-2 text-sm text-muted">
              For bank transfers received outside Stripe, log the amount here.
            </p>
            <form action={recordManualPaymentAction} className="mt-3 space-y-3">
              <input type="hidden" name="pi_id" value={pi.id} />
              <input type="hidden" name="currency" value={pi.currency} />
              <div>
                <label className="field-label" htmlFor="amount">
                  Amount ({pi.currency.toUpperCase()})
                </label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  min={0}
                  className="field-input"
                  placeholder={balance.toFixed(2)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="method">
                  Method
                </label>
                <select id="method" name="method" className="field-input">
                  <option value="wire">Bank transfer (T/T)</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <button type="submit" className="btn w-full">
                Record payment
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-line bg-white">
            <h2 className="border-b border-line px-5 py-4 text-sm font-semibold uppercase tracking-wider text-ink">
              Payment history
            </h2>
            {payments.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">No payments yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {payments.map((payment) => (
                  <li key={payment.id} className="px-5 py-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink">
                        {formatMoney(
                          Number(payment.amount) || 0,
                          payment.currency,
                        )}
                      </span>
                      <span className="text-xs uppercase text-muted">
                        {payment.method}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {formatDate(payment.created_at)}
                      {payment.stripe_session_id
                        ? ` · ${payment.stripe_session_id.slice(0, 18)}…`
                        : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-red-200 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-red-700">
              Delete invoice
            </h2>
            <p className="mt-2 text-sm text-muted">
              Removes the invoice and its payment records. This cannot be undone.
            </p>
            <form action={deletePiAction} className="mt-3">
              <input type="hidden" name="id" value={pi.id} />
              <button
                type="submit"
                className="btn w-full border-red-300 text-red-700 hover:border-red-400"
              >
                Delete this invoice
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

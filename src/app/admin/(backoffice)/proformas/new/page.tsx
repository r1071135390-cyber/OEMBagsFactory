import Link from "next/link";
import { PiForm } from "@/components/admin/pi-form";
import { createPiAction } from "../../../actions";
import { getInquiryById } from "@/lib/data/inquiries";
import { getBankAccount } from "@/lib/bank-accounts";

export const metadata = {
  title: "New proforma invoice",
};

export default async function NewProformaPage({
  searchParams,
}: {
  searchParams: Promise<{ inquiry?: string }>;
}) {
  const { inquiry: inquiryId } = await searchParams;
  const inquiry = inquiryId ? await getInquiryById(inquiryId) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            New proforma invoice
          </h1>
          <p className="mt-1 text-sm text-muted">
            Fill in the customer, the line items and the commercial terms. The
            document is issued under the receiving account for the chosen
            currency.
          </p>
        </div>
        <Link href="/admin/proformas" className="btn">
          Back to list
        </Link>
      </div>

      {inquiry && (
        <section className="rounded-xl border border-line bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Converted from RFQ {inquiry.reference}
          </p>
          <p className="mt-2 text-sm text-ink">
            {inquiry.company_name} · {inquiry.contact_name}
          </p>
          <p className="mt-1 text-sm text-muted">
            {inquiry.quantity.toLocaleString()} pcs
            {inquiry.material ? ` · ${inquiry.material}` : ""}
            {inquiry.target_price
              ? ` · target ${inquiry.currency.toUpperCase()} ${inquiry.target_price}`
              : ""}
          </p>
          {inquiry.message ? (
            <p className="mt-2 whitespace-pre-line text-sm text-muted">
              {inquiry.message}
            </p>
          ) : null}
        </section>
      )}

      <PiForm
        action={createPiAction}
        inquiryId={inquiry?.id}
        defaultCurrency={inquiry?.currency}
      />

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
          Receiving account shown on the document
        </h2>
        <p className="mt-2 text-sm text-muted">
          Accounts are managed in{" "}
          <Link
            href="/admin/bank-accounts"
            className="text-brand underline"
          >
            Bank accounts
          </Link>
          . The block printed on the invoice is selected by currency.
        </p>
        <ul className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
          {(["usd", "eur", "gbp", "cny"] as const).map((code) => {
            const account = getBankAccount(code);
            return (
              <li key={code} className="rounded-lg bg-surface-alt px-4 py-3">
                <span className="font-semibold uppercase text-ink">
                  {code}
                </span>{" "}
                · {account.bankName} · {account.account}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

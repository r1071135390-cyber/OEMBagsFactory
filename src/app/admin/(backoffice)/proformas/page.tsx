import Link from "next/link";
import { listProformas } from "@/lib/data/proforma";
import { formatMoney, PROFORMA_STATUS_LABELS } from "@/lib/pi";

export const metadata = {
  title: "Proforma invoices",
};

export default async function AdminProformasPage() {
  const proformas = await listProformas();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Proforma invoices
          </h1>
          <p className="mt-1 text-sm text-muted">
            {proformas.length} invoice{proformas.length === 1 ? "" : "s"} issued.
          </p>
        </div>
        <Link href="/admin/proformas/new" className="btn btn-primary">
          New proforma invoice
        </Link>
      </div>

      {proformas.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-5 py-10 text-center">
          <p className="text-sm text-muted">
            Nothing here yet. Create your first proforma invoice.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="bg-surface-alt text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Invoice</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Currency</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Total</th>
                <th className="px-5 py-3 text-right font-semibold">Paid</th>
                <th className="px-5 py-3 text-right font-semibold">Balance</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {proformas.map((pi) => (
                <tr key={pi.id}>
                  <td className="px-5 py-3">
                    <span className="font-mono text-xs text-ink">{pi.pi_number}</span>
                    <span className="block text-xs text-muted">
                      {new Date(pi.created_at).toISOString().slice(0, 10)}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-ink">
                    {pi.customer_name}
                    {pi.customer_company ? (
                      <span className="block text-xs text-muted">
                        {pi.customer_company}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3 uppercase text-muted">{pi.currency}</td>
                  <td className="px-5 py-3 text-muted">
                    {PROFORMA_STATUS_LABELS[pi.status]}
                  </td>
                  <td className="px-5 py-3 text-right text-ink">
                    {formatMoney(Number(pi.total_amount) || 0, pi.currency)}
                  </td>
                  <td className="px-5 py-3 text-right text-muted">
                    {formatMoney(Number(pi.paid_amount) || 0, pi.currency)}
                  </td>
                  <td className="px-5 py-3 text-right text-muted">
                    {formatMoney(Number(pi.balance_amount) || 0, pi.currency)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/proformas/${pi.id}`}
                      className="text-brand hover:underline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

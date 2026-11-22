import Link from "next/link";
import { listProformas } from "@/lib/data/proforma";
import { listInquiries } from "@/lib/data/inquiries";
import { formatMoney, PROFORMA_STATUS_LABELS } from "@/lib/pi";

export const metadata = {
  title: "Overview",
};

export default async function AdminOverviewPage() {
  const [proformas, inquiries] = await Promise.all([
    listProformas(),
    listInquiries(),
  ]);

  const total = proformas.reduce((sum, pi) => sum + (Number(pi.total_amount) || 0), 0);
  const paid = proformas.reduce((sum, pi) => sum + (Number(pi.paid_amount) || 0), 0);
  const outstanding = proformas
    .filter((pi) => pi.status !== "cancelled" && pi.status !== "draft")
    .reduce((sum, pi) => sum + (Number(pi.balance_amount) || 0), 0);

  const newInquiries = inquiries.filter((item) => item.status === "new").length;

  const stats = [
    { label: "Proforma invoices", value: String(proformas.length) },
    { label: "Open RFQs", value: String(newInquiries) },
    { label: "Invoiced value", value: formatMoney(total, "usd") },
    { label: "Received", value: formatMoney(paid, "usd") },
    { label: "Outstanding", value: formatMoney(outstanding, "usd") },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Overview</h1>
          <p className="mt-1 text-sm text-muted">
            Proforma invoices, payments and incoming RFQs.
          </p>
        </div>
        <Link href="/admin/proformas/new" className="btn btn-primary">
          New proforma invoice
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              {stat.label}
            </p>
            <p className="mt-2 text-xl font-bold tracking-tight text-ink">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
            Recent invoices
          </h2>
          <Link href="/admin/proformas" className="text-sm text-brand hover:underline">
            View all
          </Link>
        </div>

        {proformas.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted">
            No proforma invoices yet.{" "}
            <Link href="/admin/proformas/new" className="text-brand underline">
              Create the first one
            </Link>
            .
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-alt text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Total</th>
                  <th className="px-5 py-3 text-right font-semibold">Paid</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {proformas.slice(0, 10).map((pi) => (
                  <tr key={pi.id}>
                    <td className="px-5 py-3 font-mono text-xs text-ink">
                      {pi.pi_number}
                    </td>
                    <td className="px-5 py-3 text-ink">
                      {pi.customer_name}
                      {pi.customer_company ? (
                        <span className="block text-xs text-muted">
                          {pi.customer_company}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-3 text-muted">
                      {PROFORMA_STATUS_LABELS[pi.status]}
                    </td>
                    <td className="px-5 py-3 text-right text-ink">
                      {formatMoney(Number(pi.total_amount) || 0, pi.currency)}
                    </td>
                    <td className="px-5 py-3 text-right text-muted">
                      {formatMoney(Number(pi.paid_amount) || 0, pi.currency)}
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
      </section>

      <section className="rounded-xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
            Recent RFQs
          </h2>
          <Link href="/admin/inquiries" className="text-sm text-brand hover:underline">
            View all
          </Link>
        </div>

        {inquiries.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted">No RFQs yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-alt text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Reference</th>
                  <th className="px-5 py-3 font-semibold">Company</th>
                  <th className="px-5 py-3 font-semibold">Quantity</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {inquiries.slice(0, 8).map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td className="px-5 py-3 font-mono text-xs text-ink">
                      {inquiry.reference}
                    </td>
                    <td className="px-5 py-3 text-ink">
                      {inquiry.company_name}
                      <span className="block text-xs text-muted">
                        {inquiry.contact_name}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted">
                      {inquiry.quantity.toLocaleString()} pcs
                    </td>
                    <td className="px-5 py-3 text-muted">{inquiry.status}</td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/inquiries?highlight=${inquiry.id}`}
                        className="text-brand hover:underline"
                      >
                        Convert
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

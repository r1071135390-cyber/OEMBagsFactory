import Link from "next/link";
import { listInquiries } from "@/lib/data/inquiries";
import { formatDate } from "@/lib/pi";
import type { InquiryStatus } from "@/types/database";

export const metadata = {
  title: "RFQs",
};

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

const STATUS_TONES: Record<InquiryStatus, string> = {
  new: "bg-sky-50 text-sky-800",
  quoted: "bg-amber-50 text-amber-800",
  won: "bg-emerald-50 text-emerald-800",
  lost: "bg-slate-100 text-slate-600",
};

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ highlight?: string }>;
}) {
  const { highlight } = await searchParams;
  const inquiries = await listInquiries();

  const customizations = (value: unknown): string[] =>
    Array.isArray(value) ? value.map(String) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">RFQs</h1>
          <p className="mt-1 text-sm text-muted">
            {inquiries.length}{" "}
            {inquiries.length === 1 ? "enquiry" : "enquiries"} received.
            Convert one into a proforma invoice to quote.
          </p>
        </div>
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-5 py-10 text-center">
          <p className="text-sm text-muted">No enquiries yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inquiry) => (
            <article
              key={inquiry.id}
              className={`rounded-xl border bg-white p-5 ${
                highlight === inquiry.id
                  ? "border-brand ring-2 ring-brand/20"
                  : "border-line"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted">
                      {inquiry.reference}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_TONES[inquiry.status]
                      }`}
                    >
                      {STATUS_LABELS[inquiry.status]}
                    </span>
                    <span className="text-xs text-muted">
                      {formatDate(inquiry.created_at)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-ink">
                    {inquiry.company_name}
                    <span className="ml-2 font-normal text-muted">
                      {inquiry.contact_name}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {inquiry.email}
                    {inquiry.phone ? ` · ${inquiry.phone}` : ""}
                    {inquiry.country ? ` · ${inquiry.country}` : ""}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {inquiry.quantity.toLocaleString()} pcs
                    {inquiry.product_slug ? ` · ${inquiry.product_slug}` : ""}
                    {inquiry.material ? ` · ${inquiry.material}` : ""}
                    {inquiry.target_price
                      ? ` · target ${inquiry.currency.toUpperCase()} ${inquiry.target_price}`
                      : ""}
                  </p>

                  {customizations(inquiry.customizations).length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {customizations(inquiry.customizations).map((option) => (
                        <li
                          key={option}
                          className="rounded-md bg-surface-alt px-2.5 py-1 text-xs text-ink"
                        >
                          {option}
                        </li>
                      ))}
                    </ul>
                  )}

                  {inquiry.message && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
                      {inquiry.message}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  <Link
                    href={`/admin/proformas/new?inquiry=${inquiry.id}`}
                    className="btn btn-primary"
                  >
                    Convert to invoice
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

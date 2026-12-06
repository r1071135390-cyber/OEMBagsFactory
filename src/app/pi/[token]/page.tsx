import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProformaByToken } from "@/lib/data/proforma";
import { getBankAccountByCurrency } from "@/lib/data/bank-accounts";
import { geistMono } from "@/lib/fonts";
import { PiDocument } from "@/components/pi-document";
import { PrintButton } from "@/components/print-button";
import { site } from "@/lib/site";
import { PaymentPanel } from "./payment-panel";

/**
 * Public proforma invoice.
 *
 * The customer reaches this page through the tokenised link we send them — no
 * account, no login. The document renders server-side so it can be printed or
 * saved to PDF directly from the browser.
 */

export const metadata = {
  title: "Proforma Invoice",
  robots: { index: false, follow: false },
};

export default function ProformaPage({
  params,
  searchParams,
}: PageProps<"/pi/[token]">) {
  return (
    <Suspense fallback={<PiSkeleton />}>
      <ProformaContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ProformaContent({
  params,
  searchParams,
}: {
  params: PageProps<"/pi/[token]">["params"];
  searchParams: PageProps<"/pi/[token]">["searchParams"];
}) {
  const { token } = await params;
  const query = await searchParams;

  const pi = await getProformaByToken(token);
  if (!pi) notFound();

  const bank = await getBankAccountByCurrency(pi.currency);

  const paymentResult =
    query.payment === "success" || query.payment === "cancelled"
      ? query.payment
      : null;

  const paid = Number(pi.paid_amount) || 0;
  const deposit = Number(pi.deposit_amount) || 0;

  return (
    <div className={`${geistMono.variable} pi-page min-h-full bg-surface-alt`}>
      <div className="print-hidden border-b border-line bg-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <Image
              src="/Logo.png"
              alt={site.name}
              width={500}
              height={500}
              className="h-10 w-10 shrink-0 object-contain"
            />
            <div>
              <p className="text-sm font-bold tracking-tight text-ink">
                {site.name}
              </p>
              <p className="font-mono text-xs text-muted">{pi.pi_number}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">
              {pi.customer_name}
            </span>
            <PrintButton />
          </div>
        </div>
      </div>

      <div className="pi-page-grid container-page grid gap-8 py-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <PiDocument pi={pi} bank={bank} />
        </div>

        <aside className="print-hidden lg:sticky lg:top-6 lg:self-start">
          <PaymentPanel
            piId={pi.id}
            token={token}
            currency={pi.currency}
            depositAmount={deposit}
            balanceAmount={Number(pi.balance_amount) || 0}
            paidAmount={paid}
            depositRate={Number(pi.deposit_rate) || 0}
            status={pi.status}
            paymentResult={paymentResult}
          />

          <div className="mt-5 rounded-xl border border-line bg-white p-5 text-sm">
            <p className="font-semibold text-ink">Questions about this invoice?</p>
            <p className="mt-2 leading-relaxed text-muted">
              Reply to this email or write to{" "}
              <a href={`mailto:${site.email}`} className="text-brand underline">
                {site.email}
              </a>{" "}
              quoting {pi.pi_number}.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PiSkeleton() {
  return (
    <div className="min-h-full bg-surface-alt">
      <div className="container-page py-10">
        <div className="h-[40rem] animate-pulse rounded-xl bg-white" />
      </div>
    </div>
  );
}

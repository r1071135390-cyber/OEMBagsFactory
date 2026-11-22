import { getBankAccounts } from "@/lib/data/bank-accounts";
import { BankAccountEditor } from "@/components/admin/bank-account-editor";

export const metadata = {
  title: "Bank accounts",
};

export default async function AdminBankAccountsPage() {
  const accounts = await getBankAccounts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Bank accounts
        </h1>
        <p className="mt-1 text-sm text-muted">
          These are the receiving accounts printed on every proforma invoice.
          One account per currency — the invoice prints the block that matches
          its own currency.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {accounts.map((account) => (
          <section
            key={account.currency}
            className="rounded-xl border border-line bg-white p-5"
          >
            <BankAccountEditor account={account} />
          </section>
        ))}
      </div>
    </div>
  );
}

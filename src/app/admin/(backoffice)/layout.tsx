import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdminAuthenticated, isAdminAuthConfigured } from "@/lib/admin-auth";
import { site } from "@/lib/site";
import { signOut } from "../actions";

/**
 * Signed-in admin chrome.
 *
 * The session is checked here once, at the layout level, so every page in
 * the group is protected by default.
 */
export default async function BackofficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-full bg-surface-alt">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/Logo.png"
              alt={site.name}
              width={500}
              height={500}
              className="h-9 w-9 shrink-0 object-contain"
            />
            <div>
              <p className="text-sm font-bold tracking-tight text-ink">
                {site.name} · Admin
              </p>
              <p className="text-xs text-muted">Proforma invoices & payments</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 text-sm">
            <Link
              href="/admin"
              className="rounded-md px-3 py-2 text-muted hover:bg-surface-alt hover:text-brand"
            >
              Overview
            </Link>
            <Link
              href="/admin/proformas"
              className="rounded-md px-3 py-2 text-muted hover:bg-surface-alt hover:text-brand"
            >
              Proformas
            </Link>
            <Link
              href="/admin/inquiries"
              className="rounded-md px-3 py-2 text-muted hover:bg-surface-alt hover:text-brand"
            >
              RFQs
            </Link>
            <Link
              href="/admin/bank-accounts"
              className="rounded-md px-3 py-2 text-muted hover:bg-surface-alt hover:text-brand"
            >
              Bank accounts
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-md border border-line px-3 py-2 font-medium text-ink hover:border-brand hover:text-brand"
              >
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">{children}</main>

      {!isAdminAuthConfigured() && (
        <div className="mx-auto max-w-7xl px-5 pb-10 lg:px-8">
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <code className="font-mono">ADMIN_PASSWORD</code> and{" "}
            <code className="font-mono">ADMIN_SESSION_SECRET</code> are not set.
            Add them as Worker secrets before using the back office.
          </p>
        </div>
      )}
    </div>
  );
}

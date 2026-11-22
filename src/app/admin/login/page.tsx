import { redirect } from "next/navigation";
import { isAdminAuthenticated, isAdminAuthConfigured } from "@/lib/admin-auth";
import { SignInForm } from "./sign-in-form";

export const metadata = {
  title: "Sign in",
};

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-full items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm rounded-xl border border-line bg-white p-7 shadow-sm">
        <h1 className="text-xl font-bold tracking-tight text-ink">
          Admin sign in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Enter the back-office passphrase to manage proforma invoices.
        </p>

        {!isAdminAuthConfigured() && (
          <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <code className="font-mono">ADMIN_PASSWORD</code> is not set. Add it
            as a Worker secret (<code className="font-mono">wrangler secret
            put ADMIN_PASSWORD</code>) to enable sign in.
          </p>
        )}

        <SignInForm />
      </div>
    </div>
  );
}

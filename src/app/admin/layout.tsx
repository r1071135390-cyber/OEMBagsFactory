import type { Metadata } from "next";
import { geistMono } from "@/lib/fonts";

/**
 * Admin shell. The signed-in chrome and the session guard live in the
 * `(backoffice)` route group so `/admin/login` stays reachable.
 *
 * The back office reads the session cookie on every request, so the segment
 * is forced to render per request instead of being prerendered as a static
 * shell.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: LayoutProps<"/admin">) {
  return (
    <div className={`${geistMono.variable} min-h-full bg-surface-alt`}>
      {children}
    </div>
  );
}

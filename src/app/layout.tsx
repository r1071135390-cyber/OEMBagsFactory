import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { organization } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  icons: {
    icon: [{ url: "/Icon.png", type: "image/png", sizes: "500x500" }],
    shortcut: "/Icon.png",
    apple: "/Icon.png",
  },
  keywords: [
    "wholesale bag supplier",
    "custom logo bags",
    "custom canvas bags",
    "non-woven bag supplier",
    "custom paper bags",
    "ready-made bags wholesale",
    "private label packaging",
    "bag sourcing China",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
};

/**
 * Root layout — HTML shell only. The marketing header and footer live in the
 * `(site)` route group so `/admin` and the standalone PI document can render
 * without them.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <JsonLd data={organization()} />
        {children}
      </body>
    </html>
  );
}

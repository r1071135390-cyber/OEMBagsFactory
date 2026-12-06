import type { Metadata } from "next";
import { geistSans } from "@/lib/fonts";
import "./globals.css";
import { site } from "@/lib/site";
import { organization } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";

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
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [
      {
        url: "/images/hero-factory.jpg",
        width: 2560,
        height: 1440,
        alt: "Bag production line at an OEM Bags Factory partner mill in Yiwu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ["/images/hero-factory.jpg"],
  },
};

/**
 * Root layout — HTML shell only. The marketing header and footer live in the
 * `(site)` route group so `/admin` and the standalone PI document can render
 * without them.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <JsonLd data={organization()} />
        {children}
      </body>
    </html>
  );
}

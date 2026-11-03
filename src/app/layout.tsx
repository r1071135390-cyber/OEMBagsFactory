import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import { navigation, site } from "@/lib/site";
import { getCurrentYear } from "@/lib/year";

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
    "OEM bag factory",
    "custom bag manufacturer",
    "custom tote bags",
    "custom backpacks",
    "private label bags",
    "bag supplier China",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
};

function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <Image
            src="/Logo.png"
            alt={site.name}
            width={500}
            height={500}
            priority
            className="h-11 w-11 shrink-0 object-contain lg:h-12 lg:w-12"
          />
          <span className="hidden text-xl font-bold tracking-tight text-ink whitespace-nowrap lg:inline">
            {site.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex lg:gap-7">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted transition-colors hover:text-brand"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={`mailto:${site.email}`}
            className="hidden text-sm font-medium text-muted transition-colors hover:text-brand xl:inline"
          >
            {site.email}
          </a>
          <Link
            href="/inquiry"
            className="btn btn-primary !px-4 !py-2.5 text-sm whitespace-nowrap"
          >
            Get a Quote
          </Link>
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  const year = getCurrentYear();
  return (
    <footer className="mt-auto border-t border-line bg-surface-alt">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/Logo.png"
                alt={site.name}
                width={500}
                height={500}
                className="h-14 w-14 shrink-0 object-contain"
              />
              <span className="text-lg font-bold tracking-tight text-ink">
                {site.name}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {site.description}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Products</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/products?category=tote" className="hover:text-brand">
                  Custom tote bags
                </Link>
              </li>
              <li>
                <Link href="/products?category=backpack" className="hover:text-brand">
                  Custom backpacks
                </Link>
              </li>
              <li>
                <Link href="/products?category=duffel" className="hover:text-brand">
                  Duffel bags
                </Link>
              </li>
              <li>
                <Link href="/products?category=cooler-bag" className="hover:text-brand">
                  Cooler bags
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/industries" className="hover:text-brand">
                  Industries we serve
                </Link>
              </li>
              <li>
                <Link href="/#capabilities" className="hover:text-brand">
                  Factory capabilities
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand">
                  About us
                </Link>
              </li>
              <li>
                <Link href="/inquiry" className="hover:text-brand">
                  Request a quote
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Contact</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-brand">
                  {site.email}
                </a>
              </li>
              <li>{site.phone}</li>
              <li className="leading-relaxed">{site.address}</li>
              <li className="leading-relaxed">{site.workingHours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.legalName}. All rights reserved.
          </p>
          <p>MOQ from 100 pcs · 25–35 day lead time · Worldwide shipping</p>
        </div>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

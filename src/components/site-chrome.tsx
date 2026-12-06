import Image from "next/image";
import Link from "next/link";
import { navigation, site } from "@/lib/site";
import { USE_CASES } from "@/lib/taxonomy";
import { PRODUCT_MAIN_CATEGORIES } from "@/lib/product-taxonomy";
import { getCurrentYear } from "@/lib/year";

/** The bag families shown in the footer, biggest range first. */
const FOOTER_FAMILIES = [
  "tote-bags",
  "backpacks",
  "cosmetic-toiletry-bags",
  "specialty-functional-bags",
  "cooler-insulated-bags",
  "drawstring-bags",
]
  .map((slug) => PRODUCT_MAIN_CATEGORIES.find((item) => item.slug === slug))
  .filter((item): item is (typeof PRODUCT_MAIN_CATEGORIES)[number] => Boolean(item));

/**
 * Site chrome shared by every public page. Lives in the `(site)` route group
 * so the `/admin` back office and the standalone PI document can opt out of
 * the marketing header and footer.
 */
export function SiteHeader() {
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

export function SiteFooter() {
  const year = getCurrentYear();
  return (
    <footer className="mt-auto border-t border-line bg-surface-alt">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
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
            <h3 className="text-sm font-semibold text-ink">Bag families</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {FOOTER_FAMILIES.map((family) => (
                <li key={family.slug}>
                  <Link
                    href={`/products/category/${family.slug}`}
                    className="hover:text-brand"
                  >
                    {family.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/products" className="hover:text-brand">
                  All bag families →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Markets</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/use-cases" className="hover:text-brand">
                  All {USE_CASES.length} markets
                </Link>
              </li>
              <li>
                <Link href="/use-cases/promotional" className="hover:text-brand">
                  Promotional &amp; corporate
                </Link>
              </li>
              <li>
                <Link href="/use-cases/events-organisations" className="hover:text-brand">
                  Events &amp; conferences
                </Link>
              </li>
              <li>
                <Link href="/use-cases/fashion-retail" className="hover:text-brand">
                  Brands &amp; private label
                </Link>
              </li>
              <li>
                <Link href="/use-cases/retail-store" className="hover:text-brand">
                  Wholesale &amp; retail stores
                </Link>
              </li>
              <li>
                <Link href="/use-cases/gift-festive" className="hover:text-brand">
                  Gifts &amp; festive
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
                <Link href="/about#capabilities" className="hover:text-brand">
                  Supply capabilities
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand">
                  About us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-brand">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-brand">
                  Blog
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

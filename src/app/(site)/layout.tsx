import { SiteFooter, SiteHeader } from "@/components/site-chrome";

/**
 * Public marketing shell. Every page inside `(site)` renders with the site
 * header and footer.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}

import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { FloatingContact } from "@/components/floating-contact";
import { Analytics } from "@/components/analytics";

/**
 * Public marketing shell. Every page inside `(site)` renders with the site
 * header and footer, plus the floating WhatsApp / email buttons.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Analytics />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingContact />
    </>
  );
}

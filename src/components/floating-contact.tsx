import { site } from "@/lib/site";

/**
 * Floating contact buttons pinned to the bottom-right corner of every
 * marketing page. WhatsApp opens a prefilled chat with the sales number and
 * the email button opens the visitor's mail client — both use the single
 * source of truth in `site`, so a number change propagates everywhere.
 */
export function FloatingContact() {
  const waNumber = site.whatsapp.replace(/\D/g, "");
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Hello, I would like a quotation for custom branded bags.",
  )}`;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 md:bottom-6 md:right-6">
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        title="Chat on WhatsApp"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 md:h-14 md:w-14"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="h-6 w-6 md:h-7 md:w-7"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a11.611 11.611 0 0 1-5.826-1.558l-.417-.249-4.306 1.13 1.152-4.203-.267-.413a11.59 11.59 0 0 1-1.762-6.197c0-6.417 5.225-11.638 11.647-11.638 3.111 0 6.03 1.212 8.224 3.411a11.54 11.54 0 0 1 3.409 8.229c0 6.419-5.226 11.641-11.648 11.641M12 0C5.373 0 0 5.373 0 12c0 2.111.549 4.079 1.511 5.798L0 24l6.336-1.476A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0" />
        </svg>
      </a>
      <a
        href={`mailto:${site.email}?subject=${encodeURIComponent(
          "Bag quotation request",
        )}`}
        aria-label="Email us"
        title={`Email ${site.email}`}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-105 hover:bg-brand-dark md:h-14 md:w-14"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-6 w-6 md:h-7 md:w-7"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </a>
    </div>
  );
}

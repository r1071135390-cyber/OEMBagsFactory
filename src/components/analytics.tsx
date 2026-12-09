import Script from "next/script";

/** Google Analytics 4 measurement ID of the property "oembagsfactory.com". */
const MEASUREMENT_ID = "G-VTKQT83NMV";

/**
 * Google tag for the public pages. Rendered by the `(site)` layout, so admin
 * pages are not measured. Page views after a client-side navigation are
 * recorded by the stream's enhanced measurement.
 */
export function Analytics() {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${MEASUREMENT_ID}');`}
      </Script>
    </>
  );
}

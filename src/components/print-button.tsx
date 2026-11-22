"use client";

/**
 * Opens the browser print dialog. The PI document is styled for print, so
 * "Save as PDF" produces a document identical to what the customer sees.
 */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn-outline !px-4 !py-2 text-sm"
    >
      Print / Save PDF
    </button>
  );
}

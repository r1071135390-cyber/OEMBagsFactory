"use client";

import { useState } from "react";

/** Copies the public PI link to the clipboard for sharing with a customer. */
export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" onClick={copy} className="btn">
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

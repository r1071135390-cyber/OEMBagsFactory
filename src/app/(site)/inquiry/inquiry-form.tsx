"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { initialInquiryState } from "@/lib/inquiry/state";
import { submitInquiry } from "@/lib/inquiry/actions";

const CUSTOMIZATION_OPTIONS = [
  "Screen print",
  "Embroidery",
  "Heat transfer",
  "Woven label",
  "Rubber patch",
  "Sublimation",
  "Custom size",
  "Custom colour",
];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary w-full" disabled={pending}>
      {pending ? "Sending request…" : "Send request"}
    </button>
  );
}

export function InquiryForm({
  defaultProductSlug = "",
  productOptions,
}: {
  defaultProductSlug?: string;
  productOptions: { slug: string; name: string; moq: number }[];
}) {
  const [state, formAction] = useActionState(submitInquiry, initialInquiryState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "success" && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900"
        >
          <p className="font-semibold">Request received</p>
          <p className="mt-1">{state.message}</p>
          {state.reference && (
            <p className="mt-2 font-mono text-xs">
              Reference: {state.reference}
            </p>
          )}
        </div>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
        >
          {state.message}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="company_name">
            Company name <span className="text-red-500">*</span>
          </label>
          <input
            id="company_name"
            name="company_name"
            className="field-input"
            placeholder="Acme Retail Ltd."
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="contact_name">
            Contact name <span className="text-red-500">*</span>
          </label>
          <input
            id="contact_name"
            name="contact_name"
            className="field-input"
            placeholder="Jane Doe"
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="email">
            Business email <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="field-input"
            placeholder="jane@acme.com"
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="phone">
            Phone / WhatsApp
          </label>
          <input
            id="phone"
            name="phone"
            className="field-input"
            placeholder="+1 555 0100"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="country">
            Country
          </label>
          <input
            id="country"
            name="country"
            className="field-input"
            placeholder="United States"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="quantity">
            Estimated quantity <span className="text-red-500">*</span>
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            className="field-input"
            placeholder="500"
            required
          />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="product_slug">
          Product of interest
        </label>
        <select
          id="product_slug"
          name="product_slug"
          className="field-input"
          defaultValue={defaultProductSlug}
        >
          <option value="">Custom design / not listed</option>
          {productOptions.map((product) => (
            <option key={product.slug} value={product.slug}>
              {product.name} (MOQ {product.moq})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="material">
            Preferred material
          </label>
          <input
            id="material"
            name="material"
            className="field-input"
            placeholder="12oz cotton canvas / RPET 600D"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="target_price">
            Target unit price (USD)
          </label>
          <input
            id="target_price"
            name="target_price"
            type="number"
            step="0.01"
            min={0}
            className="field-input"
            placeholder="3.50"
          />
        </div>
      </div>

      <fieldset>
        <legend className="field-label">Customization required</legend>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CUSTOMIZATION_OPTIONS.map((option) => (
            <label
              key={option}
              className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink"
            >
              <input
                type="checkbox"
                name="customizations"
                value={option}
                className="h-4 w-4 rounded border-line accent-[#0b4f9e]"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="field-label" htmlFor="message">
          Specification, design link or other requirements
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          className="field-input resize-y"
          placeholder="Describe your bag, link a reference image, required delivery date, packaging requirements…"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-muted">
          We use your details only to answer this enquiry. No newsletter, no
          resale of your data.
        </p>
        <SubmitButton />
      </div>
    </form>
  );
}

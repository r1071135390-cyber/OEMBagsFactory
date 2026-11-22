"use client";

import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  CURRENCY_LABELS,
  DEFAULT_PAYMENT_TERMS,
  PAYMENT_TERMS_PRESETS,
  SHIPPING_METHODS,
  computeTotals,
  formatMoney,
} from "@/lib/pi";
import { SUPPORTED_CURRENCIES } from "@/lib/bank-accounts";
import type { ProformaInvoice, ProformaItem } from "@/types/database";
import type { AdminFormState } from "@/app/admin/actions";

const INITIAL_STATE: AdminFormState = { status: "idle", message: "" };

type Row = {
  description: string;
  material: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  imageUrl: string;
  sizes: string;
};

const EMPTY_ROW: Row = {
  description: "",
  material: "",
  quantity: "500",
  unit: "pcs",
  unitPrice: "",
  imageUrl: "",
  sizes: "",
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

export function PiForm({
  action,
  pi,
  inquiryId,
  defaultCurrency,
}: {
  action: (
    prevState: AdminFormState,
    formData: FormData,
  ) => Promise<AdminFormState>;
  pi?: ProformaInvoice;
  inquiryId?: string;
  defaultCurrency?: string;
}) {
  const [state, formAction] = useActionState(action, INITIAL_STATE);

  const [currency, setCurrency] = useState(
    (pi?.currency ?? defaultCurrency ?? "usd").toLowerCase(),
  );
  const [shippingAmount, setShippingAmount] = useState(
    pi ? String(Number(pi.shipping_amount) || 0) : "0",
  );
  const [depositRate, setDepositRate] = useState(
    pi ? String(Number(pi.deposit_rate) || 30) : "30",
  );

  const [rows, setRows] = useState<Row[]>(() => {
    const items = pi?.items as ProformaItem[] | undefined;
    if (!items || items.length === 0) return [EMPTY_ROW];
    return items.map((item) => ({
      description: item.description,
      material: item.material,
      quantity: String(item.quantity),
      unit: item.unit || "pcs",
      unitPrice: String(item.unit_price),
      imageUrl: item.image_url ?? "",
      sizes: item.sizes
        .map((size) => `${size.label} x ${size.quantity}`)
        .join(", "),
    }));
  });

  const previewItems = useMemo<ProformaItem[]>(
    () =>
      rows
        .filter((row) => row.description.trim() && Number(row.quantity) > 0)
        .map((row) => ({
          description: row.description,
          material: row.material,
          quantity: Number(row.quantity) || 0,
          unit: row.unit || "pcs",
          unit_price: Number(row.unitPrice) || 0,
          image_url: row.imageUrl || null,
          sizes: [],
        })),
    [rows],
  );

  const totals = useMemo(
    () =>
      computeTotals(
        previewItems,
        Number(shippingAmount) || 0,
        Number(depositRate) || 0,
      ),
    [previewItems, shippingAmount, depositRate],
  );

  function updateRow(index: number, patch: Partial<Row>) {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {pi && <input type="hidden" name="id" value={pi.id} />}
      {inquiryId && <input type="hidden" name="inquiry_id" value={inquiryId} />}

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {state.message}
        </p>
      )}

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
          Customer
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="customer_name">
              Contact name *
            </label>
            <input
              id="customer_name"
              name="customer_name"
              className="field-input"
              defaultValue={pi?.customer_name ?? ""}
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="customer_company">
              Company
            </label>
            <input
              id="customer_company"
              name="customer_company"
              className="field-input"
              defaultValue={pi?.customer_company ?? ""}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="customer_address">
              Address
            </label>
            <textarea
              id="customer_address"
              name="customer_address"
              rows={2}
              className="field-input resize-y"
              defaultValue={pi?.customer_address ?? ""}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="customer_email">
              Email
            </label>
            <input
              id="customer_email"
              name="customer_email"
              type="email"
              className="field-input"
              defaultValue={pi?.customer_email ?? ""}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="customer_phone">
              Phone / WhatsApp
            </label>
            <input
              id="customer_phone"
              name="customer_phone"
              className="field-input"
              defaultValue={pi?.customer_phone ?? ""}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
            Line items
          </h2>
          <button
            type="button"
            onClick={() => setRows((current) => [...current, EMPTY_ROW])}
            className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-brand hover:text-brand"
          >
            Add row
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {rows.map((row, index) => (
            <div
              key={index}
              className="rounded-lg border border-line bg-surface-alt p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Item {index + 1}
                </span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setRows((current) =>
                        current.filter((_, rowIndex) => rowIndex !== index),
                      )
                    }
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-6">
                <div className="sm:col-span-4">
                  <label className="field-label" htmlFor={`item_description_${index}`}>
                    Description *
                  </label>
                  <input
                    id={`item_description_${index}`}
                    name="item_description"
                    className="field-input"
                    value={row.description}
                    onChange={(event) =>
                      updateRow(index, { description: event.target.value })
                    }
                    placeholder="Custom cotton canvas tote bag"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor={`item_material_${index}`}>
                    Fabric / material
                  </label>
                  <input
                    id={`item_material_${index}`}
                    name="item_material"
                    className="field-input"
                    value={row.material}
                    onChange={(event) =>
                      updateRow(index, { material: event.target.value })
                    }
                    placeholder="12oz cotton canvas"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="field-label" htmlFor={`item_quantity_${index}`}>
                    Qty *
                  </label>
                  <input
                    id={`item_quantity_${index}`}
                    name="item_quantity"
                    type="number"
                    min={1}
                    className="field-input"
                    value={row.quantity}
                    onChange={(event) =>
                      updateRow(index, { quantity: event.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="field-label" htmlFor={`item_unit_${index}`}>
                    Unit
                  </label>
                  <input
                    id={`item_unit_${index}`}
                    name="item_unit"
                    className="field-input"
                    value={row.unit}
                    onChange={(event) =>
                      updateRow(index, { unit: event.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="field-label" htmlFor={`item_unit_price_${index}`}>
                    Unit price *
                  </label>
                  <input
                    id={`item_unit_price_${index}`}
                    name="item_unit_price"
                    type="number"
                    step="0.01"
                    min={0}
                    className="field-input"
                    value={row.unitPrice}
                    onChange={(event) =>
                      updateRow(index, { unitPrice: event.target.value })
                    }
                    placeholder="3.80"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor={`item_sizes_${index}`}>
                    Size breakdown
                  </label>
                  <input
                    id={`item_sizes_${index}`}
                    name="item_sizes"
                    className="field-input"
                    value={row.sizes}
                    onChange={(event) =>
                      updateRow(index, { sizes: event.target.value })
                    }
                    placeholder="S x 100, M x 200, L x 200"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="field-label" htmlFor={`item_image_url_${index}`}>
                    Image URL
                  </label>
                  <input
                    id={`item_image_url_${index}`}
                    name="item_image_url"
                    className="field-input"
                    value={row.imageUrl}
                    onChange={(event) =>
                      updateRow(index, { imageUrl: event.target.value })
                    }
                    placeholder="/images/products/tote-canvas.jpg"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
          Commercial terms
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="currency">
              Currency
            </label>
            <select
              id="currency"
              name="currency"
              className="field-input"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
            >
              {SUPPORTED_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {CURRENCY_LABELS[code] ?? code.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="shipping_method">
              Shipping term
            </label>
            <select
              id="shipping_method"
              name="shipping_method"
              className="field-input"
              defaultValue={pi?.shipping_method ?? "FOB"}
            >
              {SHIPPING_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="shipping_amount">
              Shipping amount
            </label>
            <input
              id="shipping_amount"
              name="shipping_amount"
              type="number"
              step="0.01"
              min={0}
              className="field-input"
              value={shippingAmount}
              onChange={(event) => setShippingAmount(event.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="deposit_rate">
              Deposit %
            </label>
            <input
              id="deposit_rate"
              name="deposit_rate"
              type="number"
              step="1"
              min={0}
              max={100}
              className="field-input"
              value={depositRate}
              onChange={(event) => setDepositRate(event.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="lead_time_days">
              Lead time (days)
            </label>
            <input
              id="lead_time_days"
              name="lead_time_days"
              type="number"
              min={1}
              className="field-input"
              defaultValue={pi?.lead_time_days ?? 30}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="valid_until">
              Valid until
            </label>
            <input
              id="valid_until"
              name="valid_until"
              type="date"
              className="field-input"
              defaultValue={pi?.valid_until?.slice(0, 10) ?? ""}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              name="status"
              className="field-input"
              defaultValue={pi?.status ?? "draft"}
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="viewed">Viewed</option>
              <option value="partially_paid">Partially paid</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="payment_terms">
              Terms of payment
            </label>
            <select
              id="payment_terms"
              name="payment_terms"
              className="field-input"
              defaultValue={pi?.payment_terms ?? DEFAULT_PAYMENT_TERMS}
            >
              {PAYMENT_TERMS_PRESETS.map((terms) => (
                <option key={terms} value={terms}>
                  {terms}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="field-label" htmlFor="notes">
              Notes / remarks
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              className="field-input resize-y"
              defaultValue={pi?.notes ?? ""}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">
          Summary
        </h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-semibold text-ink">
              {formatMoney(totals.subtotal, currency)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Shipping</dt>
            <dd className="font-semibold text-ink">
              {formatMoney(Number(shippingAmount) || 0, currency)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2">
            <dt className="font-semibold text-ink">Total</dt>
            <dd className="text-lg font-bold text-ink">
              {formatMoney(totals.total, currency)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Deposit ({depositRate || 0}%)</dt>
            <dd className="font-semibold text-ink">
              {formatMoney(totals.deposit, currency)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Balance after deposit</dt>
            <dd className="font-semibold text-ink">
              {formatMoney(totals.balance, currency)}
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <SubmitButton label={pi ? "Save changes" : "Create proforma invoice"} />
        </div>
      </section>
    </form>
  );
}

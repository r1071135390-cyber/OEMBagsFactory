import type { ProformaInvoice, ProformaItem } from "@/types/database";
import type { BankAccountDetails } from "@/lib/bank-accounts";
import { formatDate, formatMoney, itemTotal } from "@/lib/pi";
import { site } from "@/lib/site";

/**
 * The customer-facing proforma invoice.
 *
 * The layout follows the seven-section PI format the group already sends out:
 * brand header, factory / invoice grid, bill-to block, six-column item table,
 * contract terms with the bank block embedded under (4), the two-originals
 * sentence and the seller / buyer stamp row.
 *
 * Colour rules are deliberate and narrow — black for everything the reader
 * reads, blue only for the bank values that have to be copied into a wire
 * form, and a single red italic line reminding the buyer that the beneficiary
 * name must be written out in full.
 */

const BLACK = "#0a0a0a";
const RED = "#cc3d00";
const BLUE = "#0000ff";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2" style={{ color: BLACK }}>
      <span
        style={{
          width: "110px",
          textTransform: "uppercase",
          fontWeight: 700,
        }}
      >
        {label}
      </span>
      <span style={{ flex: 1, fontWeight: 700 }}>{value || "—"}</span>
    </div>
  );
}

function BankRow({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        color: BLACK,
        gridColumn: wide ? "span 2" : undefined,
      }}
    >
      <span
        style={{
          width: "150px",
          textTransform: "uppercase",
          fontWeight: 700,
        }}
      >
        {label}
      </span>
      <span style={{ flex: 1, fontWeight: 700, color: BLUE }}>{value}</span>
    </div>
  );
}

export function PiDocument({
  pi,
  bank,
}: {
  pi: ProformaInvoice;
  bank: BankAccountDetails;
}) {
  const items = (pi.items ?? []) as ProformaItem[];
  const currency = (pi.currency || "usd").toLowerCase();
  const currencyCode = currency.toUpperCase();

  const subtotal = Number(pi.subtotal) || 0;
  const shipping = Number(pi.shipping_amount) || 0;
  const total = Number(pi.total_amount) || 0;
  const deposit = Number(pi.deposit_amount) || 0;
  const paid = Number(pi.paid_amount) || 0;
  const balance = Number(pi.balance_amount) || 0;

  const paymentTerms =
    pi.payment_terms ||
    "30% deposit by T/T, 70% balance before shipment";

  const leadTimeText = pi.lead_time_days
    ? `About ${pi.lead_time_days} days after deposit received`
    : "About 30 days after deposit received";

  return (
    <article
      id="pi-document"
      style={{
        maxWidth: "56rem",
        margin: "0 auto",
        border: `2px solid ${BLACK}`,
        background: "#ffffff",
        padding: "1.5rem",
        boxShadow: `6px 6px 0 0 rgba(10,10,10,1)`,
        color: BLACK,
        fontSize: 12,
        lineHeight: 1.4,
      }}
    >
      {/* 1 — Brand header */}
      <header
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          borderTop: `1px solid ${BLACK}`,
          borderBottom: `1px solid ${BLACK}`,
          padding: "8px 16px",
        }}
        className="sm:flex-row sm:items-center sm:gap-6"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/Logo.png"
          alt={site.name}
          style={{ height: 64, width: "auto", objectFit: "contain" }}
        />
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontWeight: 800, letterSpacing: "0.02em" }}>
            {bank.beneficiary}
          </div>
          <div style={{ marginTop: 2 }}>{bank.companyAddress}</div>
          <h1
            style={{
              margin: "6px 0 0",
              fontSize: 22,
              letterSpacing: "0.3em",
              fontWeight: 800,
            }}
          >
            PROFORMA INVOICE
          </h1>
        </div>
      </header>

      {/* 2 — Factory / invoice info */}
      <section style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            flex: 1,
            borderRight: `1px solid ${BLACK}`,
            padding: 12,
          }}
          className="sm:border-r"
        >
          <div>FM: {site.domain}</div>
          <div style={{ fontWeight: 700 }}>{bank.beneficiary}</div>
          <div>{bank.companyAddress}</div>
          <div style={{ marginTop: 4 }}>
            CONTACT:{" "}
            <span style={{ color: BLUE, fontWeight: 700 }}>{site.phone}</span>
            {" / "}
            <span style={{ color: BLUE, fontWeight: 700 }}>{site.email}</span>
          </div>
        </div>
        <div
          style={{
            flex: 1,
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          <Field label="Invoice No.:" value={pi.pi_number} />
          <Field label="Issue Date:" value={formatDate(pi.created_at)} />
          <Field label="Lead Time:" value={leadTimeText} />
          {pi.valid_until ? (
            <Field label="Valid Until:" value={formatDate(pi.valid_until)} />
          ) : null}
        </div>
      </section>

      {/* 3 — Bill to */}
      <section
        style={{ borderBottom: `1px solid ${BLACK}`, padding: 12 }}
      >
        <div style={{ fontWeight: 800, textTransform: "uppercase" }}>
          To: {pi.customer_name}
          {pi.customer_company ? ` / ${pi.customer_company}` : ""}
        </div>
        {pi.customer_address ? (
          <div style={{ textTransform: "uppercase" }}>{pi.customer_address}</div>
        ) : null}
        <div>
          {[pi.customer_phone, pi.customer_email].filter(Boolean).join(" / ")}
        </div>
      </section>

      {/* 4 — Item table */}
      <section>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
          }}
        >
          <colgroup>
            <col style={{ width: "15%" }} />
            <col style={{ width: "35%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "12%" }} />
          </colgroup>
          <thead>
            <tr style={{ background: "#fafafa" }}>
              {[
                "Product Picture",
                "Description",
                "Fabric Content",
                "Qty",
                `Price (${currencyCode})`,
                `Total (${currencyCode})`,
              ].map((heading) => (
                <th
                  key={heading}
                  style={{
                    border: `1px solid ${BLACK}`,
                    padding: 8,
                    fontSize: 10,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    textAlign: "left",
                  }}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={`${item.description}-${index}`}>
                <td style={{ border: `1px solid ${BLACK}`, padding: 8 }}>
                  {item.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.description}
                      style={{
                        width: 96,
                        height: 96,
                        objectFit: "contain",
                        border: "1px solid rgba(10,10,10,0.2)",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 96,
                        height: 96,
                        border: `1px dashed rgba(10,10,10,0.3)`,
                      }}
                    />
                  )}
                </td>
                <td
                  style={{
                    border: `1px solid ${BLACK}`,
                    padding: 8,
                    fontWeight: 700,
                    wordBreak: "break-word",
                  }}
                >
                  {item.description}
                </td>
                <td
                  style={{
                    border: `1px solid ${BLACK}`,
                    padding: 8,
                    wordBreak: "break-word",
                  }}
                >
                  {item.material || "—"}
                </td>
                <td
                  style={{
                    border: `1px solid ${BLACK}`,
                    padding: 8,
                    textAlign: "right",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.quantity} {item.unit || "pcs"}
                </td>
                <td
                  style={{
                    border: `1px solid ${BLACK}`,
                    padding: 8,
                    textAlign: "right",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatMoney(item.unit_price, currency)}
                </td>
                <td
                  style={{
                    border: `1px solid ${BLACK}`,
                    padding: 8,
                    textAlign: "right",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatMoney(itemTotal(item), currency)}
                </td>
              </tr>
            ))}

            {items.map((item, index) =>
              item.sizes && item.sizes.length > 0 ? (
                <tr key={`sizes-${index}`} style={{ background: "#fafafa" }}>
                  <td style={{ border: `1px solid ${BLACK}`, padding: 8 }} />
                  <td
                    colSpan={5}
                    style={{
                      border: `1px solid ${BLACK}`,
                      padding: 8,
                      fontSize: 10,
                    }}
                  >
                    Size Breakdown:{" "}
                    {item.sizes
                      .map((size) => `${size.label} ×${size.quantity}`)
                      .join("  ")}
                  </td>
                </tr>
              ) : null,
            )}

            <tr>
              <td style={{ border: `1px solid ${BLACK}`, padding: 8 }} />
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  fontStyle: "italic",
                }}
              >
                {pi.shipping_method}
              </td>
              <td style={{ border: `1px solid ${BLACK}`, padding: 8 }} />
              <td style={{ border: `1px solid ${BLACK}`, padding: 8 }} />
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  fontSize: 10,
                }}
              >
                Shipping Cost ({currencyCode})
              </td>
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  whiteSpace: "nowrap",
                }}
              >
                {formatMoney(shipping, currency)}
              </td>
            </tr>

            <tr>
              <td colSpan={4} style={{ border: `1px solid ${BLACK}` }} />
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  fontSize: 10,
                }}
              >
                Subtotal ({currencyCode})
              </td>
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                {formatMoney(subtotal, currency)}
              </td>
            </tr>

            <tr>
              <td colSpan={4} style={{ border: `1px solid ${BLACK}` }} />
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                TOTAL ({currencyCode}):
              </td>
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: "8px 4px",
                  textAlign: "right",
                  fontSize: 14,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                }}
              >
                {formatMoney(total, currency)}
              </td>
            </tr>

            <tr>
              <td colSpan={4} style={{ border: `1px solid ${BLACK}` }} />
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  fontSize: 10,
                }}
              >
                Deposit ({pi.deposit_rate}%):
              </td>
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  whiteSpace: "nowrap",
                }}
              >
                {formatMoney(deposit, currency)}
              </td>
            </tr>

            <tr>
              <td colSpan={4} style={{ border: `1px solid ${BLACK}` }} />
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  fontSize: 10,
                }}
              >
                Paid to date:
              </td>
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  whiteSpace: "nowrap",
                }}
              >
                {formatMoney(paid, currency)}
              </td>
            </tr>

            <tr>
              <td colSpan={4} style={{ border: `1px solid ${BLACK}` }} />
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: 8,
                  textAlign: "right",
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                BALANCE DUE ({currencyCode}):
              </td>
              <td
                style={{
                  border: `1px solid ${BLACK}`,
                  padding: "8px 4px",
                  textAlign: "right",
                  fontSize: 13,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                }}
              >
                {formatMoney(balance, currency)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* 5 — Contract terms, with the bank block under (4) */}
      <section
        style={{ borderBottom: `1px solid ${BLACK}`, padding: 12, fontSize: 10 }}
      >
        <p style={{ margin: "0 0 4px" }}>
          (1) Port of Loading: Yiwu / Ningbo / Shanghai or any designated Chinese
          ports.
        </p>
        <p style={{ margin: "0 0 4px" }}>
          (2) Port of Destination: As Buyer address above.
        </p>
        <p style={{ margin: "0 0 4px" }}>
          (3) Shipping Term: {(pi.shipping_method || "FOB").toUpperCase()}.
        </p>
        <p style={{ margin: "0 0 4px" }}>
          (4) Terms of Payment: {paymentTerms}.
        </p>

        {/* 5b — Bank info */}
        <div
          style={{
            marginTop: 12,
            paddingTop: 8,
            borderTop: `1px solid ${BLACK}`,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            Bank Info:
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "4px 12px",
            }}
          >
            <BankRow label="Beneficiary (Company Name):" value={bank.beneficiary} />
            <BankRow label="Support Currency:" value={currencyCode} />
            {bank.iban ? <BankRow label="IBAN:" value={bank.iban} /> : null}
            <BankRow label="Bank Name:" value={bank.bankName} />
            <BankRow label="Bank Account:" value={bank.account} />
            <BankRow label="Bank SWIFT Code:" value={bank.swift} />
            <BankRow label="Bank Address:" value={bank.bankAddress} wide />
            {bank.bankCountry ? (
              <BankRow label="Bank Country:" value={bank.bankCountry} />
            ) : null}
            {bank.routingNumber ? (
              <BankRow label="Routing Number:" value={bank.routingNumber} />
            ) : null}
            {bank.cnaps ? <BankRow label="CNAPS Code:" value={bank.cnaps} /> : null}
            {bank.intermediaryBank ? (
              <BankRow label="Intermediary Bank:" value={bank.intermediaryBank} />
            ) : null}
          </div>
          <p
            style={{
              margin: "8px 0 0",
              color: RED,
              fontStyle: "italic",
            }}
          >
            *The company name must be written in full — do not abbreviate. Any
            difference between the beneficiary name on the wire and the name
            above may delay the payment.
          </p>
          {bank.notes ? (
            <p style={{ margin: "4px 0 0", fontStyle: "italic", opacity: 0.75 }}>
              Note: {bank.notes}
            </p>
          ) : null}
        </div>

        <p style={{ margin: "12px 0 4px" }}>(5) Production Time: {leadTimeText}.</p>
        <p style={{ margin: "0 0 4px" }}>
          (6) Tolerance: Quantity tolerance of +5% can be accepted; the seller
          shall make up the shortage in the next shipment. 2%–3% of the
          defective products can be allowed and accepted.
        </p>
        <p style={{ margin: "0 0 4px" }}>(7) Additional Clause:</p>
        <p style={{ margin: "0 0 4px", paddingLeft: 14 }}>
          (a) The buyer confirms to have the commercial rights to reproduce the
          design and artwork supplied.
        </p>
        <p style={{ margin: "0 0 4px", paddingLeft: 14 }}>
          (b) Any loss caused by the buyer&apos;s changes to the agreed
          contract will be borne by the buyer.
        </p>
        <p style={{ margin: "0 0 4px", paddingLeft: 14 }}>
          (c) The seller shall inform the buyer to arrange the balance one week
          before shipment.
        </p>
        <p style={{ margin: "0 0 4px", paddingLeft: 14 }}>
          (d) The contract effective date starts when the seller receives the
          deposit.
        </p>
        <p style={{ margin: "0 0 4px", paddingLeft: 14 }}>
          (e) Force Majeure: the seller shall not be liable for delays caused
          by events beyond its reasonable control.
        </p>

        {pi.notes ? (
          <p style={{ margin: "10px 0 0" }}>Remarks: {pi.notes}</p>
        ) : null}
      </section>

      {/* 6 — Two originals */}
      <section
        style={{
          borderBottom: `1px solid ${BLACK}`,
          padding: "8px 16px",
          textAlign: "center",
          fontSize: 10,
          fontStyle: "italic",
        }}
      >
        This contract is made out in two original copies, one copy to be held by
        each party in witness thereof.
      </section>

      {/* 7 — Stamps */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 12,
          padding: 12,
          fontSize: 10,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, textTransform: "uppercase" }}>
            Seller Stamp/ Signature:
          </div>
          <div style={{ height: 24 }} />
          <div style={{ fontWeight: 800, fontSize: 12, textTransform: "uppercase" }}>
            {bank.beneficiary}
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, textTransform: "uppercase" }}>
            Buyer Stamp/ Signature:
          </div>
          <div style={{ height: 24 }} />
          <div style={{ fontWeight: 800, fontSize: 12, textTransform: "uppercase" }}>
            {pi.customer_name || "—"}
          </div>
        </div>
      </section>
    </article>
  );
}

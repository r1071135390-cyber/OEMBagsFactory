"use server";

import { siteUrl } from "@/lib/env";
import {
  getProformaById,
  getProformaByToken,
  markProformaViewed,
} from "@/lib/data/proforma";
import { getStripe } from "@/lib/stripe";
import { round2 } from "@/lib/pi";

/**
 * Server actions backing the public PI page.
 *
 * Both actions are reachable without a session: the PI is addressed by its
 * random access token, which is the only credential a customer receives.
 */

/** Flip a sent invoice to "viewed" the first time the customer opens it. */
export async function markPiViewed(token: string): Promise<void> {
  if (!token) return;

  const pi = await getProformaByToken(token);
  if (!pi) return;

  await markProformaViewed(pi.id);
}

/**
 * Create a Stripe Checkout session for the amount currently due on a PI and
 * return its URL. The caller redirects the browser to it.
 *
 * `kind` selects which leg of the payment is being collected: the deposit up
 * front, or the balance once the deposit has been received.
 */
export async function startPayment(input: {
  piId: string;
  kind: "deposit" | "balance";
}): Promise<{ url?: string; error?: string }> {
  const pi = await getProformaById(input.piId);
  if (!pi) return { error: "Invoice not found." };

  if (pi.status === "cancelled" || pi.status === "expired") {
    return { error: "This invoice is no longer payable." };
  }

  const paid = round2(Number(pi.paid_amount) || 0);
  const total = round2(Number(pi.total_amount) || 0);
  const deposit = round2(Number(pi.deposit_amount) || 0);

  const amount =
    input.kind === "deposit"
      ? round2(Math.max(deposit - paid, 0))
      : round2(Math.max(total - paid, 0));

  if (amount <= 0) {
    return { error: "This invoice is already settled in full." };
  }

  const currency = (pi.currency || "usd").toLowerCase();

  let session;
  try {
    const stripe = getStripe();
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: pi.customer_email || undefined,
      client_reference_id: pi.pi_number,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: Math.round(amount * 100),
            product_data: {
              name: `Proforma invoice ${pi.pi_number}`,
              description:
                input.kind === "deposit"
                  ? `Deposit (${pi.deposit_rate}%) for order ${pi.pi_number}`
                  : `Balance payment for order ${pi.pi_number}`,
            },
          },
        },
      ],
      metadata: {
        pi_id: pi.id,
        pi_number: pi.pi_number,
        payment_kind: input.kind,
        site: "oembagsfactory",
      },
      success_url: `${siteUrl}/pi/${pi.access_token}?payment=success`,
      cancel_url: `${siteUrl}/pi/${pi.access_token}?payment=cancelled`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[pi-payment] checkout session failed:", message);
    return {
      error:
        "Online card payment is not available at the moment. Please use the bank transfer details below and reference the invoice number.",
    };
  }

  if (!session.url) {
    return { error: "Could not start the payment. Please try again." };
  }

  return { url: session.url };
}

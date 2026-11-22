import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getStripe, getStripeWebhookSecret } from "@/lib/stripe";
import { recordPayment } from "@/lib/data/proforma";

/**
 * Stripe webhook endpoint.
 *
 * Verifies the signature against the raw request body, then hands the event
 * to the handler switch. Every event type used by this project must be
 * registered explicitly below — never trust `event.type` without a case.
 */
export async function POST(request: Request) {
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 },
    );
  }

  const payload = await request.text();

  let event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      getStripeWebhookSecret(),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[stripe-webhook] signature verification failed:", message);
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${message}` },
      { status: 400 },
    );
  }

  switch (event.type) {
    case "checkout.session.completed": {
      // Deposit received for a confirmed order.
      const session = event.data.object;
      console.log("[stripe-webhook] checkout completed:", session.id);

      if (session.payment_status !== "paid") break;

      const piId = session.metadata?.pi_id;
      if (!piId) {
        console.warn(
          "[stripe-webhook] checkout session without pi_id metadata:",
          session.id,
        );
        break;
      }

      const currency = (session.currency || "usd").toLowerCase();
      const amount = (session.amount_total ?? 0) / 100;

      const pi = await recordPayment({
        piId,
        amount,
        currency,
        method: "stripe",
        status: "paid",
        stripeSessionId: session.id,
        stripePaymentIntent:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : null,
      });

      if (!pi) {
        console.error(
          "[stripe-webhook] could not record payment for pi:",
          piId,
        );
        break;
      }

      console.log(
        "[stripe-webhook] recorded payment:",
        pi.pi_number,
        amount,
        currency,
      );
      break;
    }
    case "checkout.session.expired": {
      const session = event.data.object;
      console.log("[stripe-webhook] checkout expired:", session.id);
      break;
    }
    default: {
      console.log("[stripe-webhook] unhandled event type:", event.type);
    }
  }

  return NextResponse.json({ received: true });
}

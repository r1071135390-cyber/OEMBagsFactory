import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getStripe, getStripeWebhookSecret } from "@/lib/stripe";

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

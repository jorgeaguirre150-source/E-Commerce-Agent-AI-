import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { insertOrder, recordFunnel } from "@/lib/db";
import { productBySlug } from "@/lib/products";
import { nanoid } from "nanoid";
import type Stripe from "stripe";

export const runtime = "nodejs";

/**
 * Stripe webhook receiver.
 *
 * Local dev: install Stripe CLI and run
 *    stripe listen --forward-to localhost:3000/api/webhooks/stripe
 * The CLI prints a `whsec_...` value — put it in .env.local as STRIPE_WEBHOOK_SECRET.
 *
 * Production: create the endpoint in Stripe dashboard, point it at
 * https://<your-domain>/api/webhooks/stripe and listen on:
 *    - checkout.session.completed
 *    - charge.refunded
 */
export async function POST(req: Request) {
  if (!stripe) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 500 });
  }

  const sig = req.headers.get("stripe-signature");
  const whsec = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !whsec) {
    return NextResponse.json(
      { error: "Missing signature or STRIPE_WEBHOOK_SECRET" },
      { status: 400 },
    );
  }

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, whsec);
  } catch (e) {
    return NextResponse.json({ error: `Bad signature: ${e}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case "charge.refunded":
        // Future work: mark order refunded + log incident with refund amount.
        break;
      default:
        // Ignore unknown event types — they're fine to no-op.
        break;
    }
    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("Webhook handler failed:", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  if (!stripe) return;

  // Pull line items with the product metadata we stamped at checkout creation.
  const items = await stripe.checkout.sessions.listLineItems(session.id, {
    limit: 100,
    expand: ["data.price.product"],
  });

  const orderId = `ord_${nanoid(10)}`;
  const subtotal = session.amount_subtotal ?? 0;
  const shipping = session.shipping_cost?.amount_total ?? 0;
  const tax = session.total_details?.amount_tax ?? 0;
  const total = session.amount_total ?? 0;
  // Stripe Europe fee is ~1.4% + 0.25€ for European cards. Stored for transparency.
  const stripeFee = Math.round(total * 0.014) + 25;

  const orderLines = items.data.map((li) => {
    const productObj = (li.price?.product ?? null) as Stripe.Product | string | null;
    const meta =
      typeof productObj === "object" && productObj && "metadata" in productObj
        ? productObj.metadata
        : {};
    const slug = (meta as Record<string, string>).slug ?? "";
    const cogsCents = Number((meta as Record<string, string>).cogs_cents ?? "0") || 0;
    const fallback = slug ? productBySlug(slug) : undefined;
    return {
      productSlug: slug,
      productName: li.description ?? fallback?.name ?? "Producto",
      quantity: li.quantity ?? 1,
      priceCents: li.price?.unit_amount ?? 0,
      cogsCents,
    };
  });

  insertOrder({
    id: orderId,
    stripeSessionId: session.id,
    stripePaymentId:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? null,
    email: session.customer_details?.email ?? null,
    name: session.customer_details?.name ?? null,
    country: session.customer_details?.address?.country ?? null,
    subtotalCents: subtotal,
    shippingCents: shipping,
    taxCents: tax,
    stripeFeeCents: stripeFee,
    totalCents: total,
    currency: (session.currency ?? "eur").toUpperCase(),
    source: (session.metadata?.source as string) ?? "direct",
    items: orderLines,
  });

  const sid = (session.metadata?.pwt_sid as string) ?? "unknown";
  recordFunnel({ sessionId: sid, event: "paid", productSlug: null, valueCents: total });
}

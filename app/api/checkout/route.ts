import { NextResponse } from "next/server";
import { z } from "zod";
import { assertStripe } from "@/lib/stripe";
import { productBySlug } from "@/lib/products";
import { recordFunnel } from "@/lib/db";
import { cookies } from "next/headers";

export const runtime = "nodejs";

const Body = z.object({
  items: z
    .array(
      z.object({
        slug: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(20),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  // Validate every line item against the server-side catalog. Never trust client prices.
  const lineItems = parsed.data.items.map((it) => {
    const p = productBySlug(it.slug);
    if (!p || !p.active) throw new Error(`Producto no encontrado: ${it.slug}`);
    return {
      quantity: it.quantity,
      price_data: {
        currency: "eur",
        unit_amount: p.priceCents,
        product_data: {
          name: p.name,
          description: `${p.nicheName} · ${p.type}`,
          images: [p.imageUrl.startsWith("http") ? p.imageUrl : ""].filter(Boolean),
          metadata: {
            slug: p.slug,
            brand_slug: p.brandSlug,
            cogs_cents: String(p.cogsCents),
          },
        },
      },
    };
  });

  // The "primary" brand of the order is the brand of the first item. If a
  // customer somehow mixes brands (rare in practice — the UX nudges single-brand
  // sessions), the order is tagged with the first item's brand and each
  // order_item keeps its own brand_slug.
  const firstSlug = parsed.data.items[0]?.slug;
  const primaryBrand = firstSlug ? productBySlug(firstSlug)?.brandSlug ?? "pawtrait-club" : "pawtrait-club";

  const jar = await cookies();
  const sid = jar.get("pwt_sid")?.value ?? "anon";

  let stripe;
  try {
    stripe = assertStripe();
  } catch {
    return NextResponse.json(
      { error: "Stripe no configurado. Añade STRIPE_SECRET_KEY en .env.local." },
      { status: 500 },
    );
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout/cancel`,
    automatic_tax: { enabled: false },
    shipping_address_collection: {
      allowed_countries: [
        "ES", "PT", "FR", "DE", "IT", "NL", "BE", "AT", "IE", "LU",
        "FI", "DK", "SE", "PL", "CZ", "SK", "HU", "RO", "BG", "GR",
        "HR", "SI", "EE", "LV", "LT", "MT", "CY",
      ],
    },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 495, currency: "eur" },
          display_name: "Estándar UE (3-5 días)",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 3 },
            maximum: { unit: "business_day", value: 5 },
          },
        },
      },
    ],
    metadata: {
      pwt_sid: sid,
      brand_slug: primaryBrand,
      source: "direct",
    },
    locale: "es",
  });

  recordFunnel({
    sessionId: sid,
    brandSlug: primaryBrand,
    event: "begin_checkout",
    productSlug: null,
    valueCents: null,
  });

  return NextResponse.json({ url: session.url, id: session.id });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { recordTraffic, recordFunnel } from "@/lib/db";
import { cookies, headers } from "next/headers";

export const runtime = "nodejs";

const Body = z.object({
  event: z.enum(["pageview", "view_product", "add_to_cart", "begin_checkout", "paid"]),
  path: z.string().optional(),
  productSlug: z.string().optional().nullable(),
  valueCents: z.number().int().nonnegative().optional().nullable(),
  source: z.string().optional().nullable(),
  referrer: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid body" }, { status: 400 });
  }

  const jar = await cookies();
  const sid = jar.get("pwt_sid")?.value ?? "anon";
  const h = await headers();
  const ua = h.get("user-agent");

  const e = parsed.data;
  if (e.event === "pageview") {
    recordTraffic({
      sessionId: sid,
      path: e.path ?? "/",
      referrer: e.referrer ?? null,
      source: e.source ?? null,
      userAgent: ua,
    });
  } else {
    recordFunnel({
      sessionId: sid,
      event: e.event,
      productSlug: e.productSlug ?? null,
      valueCents: e.valueCents ?? null,
    });
  }

  return NextResponse.json({ ok: true });
}

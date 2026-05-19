import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 proxy (replaces the legacy `middleware.ts` convention).
 *
 * - Ensures every visitor has a long-lived `pwt_sid` cookie used by /api/track
 *   to attribute traffic and funnel events.
 * - Injects `x-pathname` so server layouts (notably /admin) know which URL is
 *   being rendered without infinite-looping on `/admin/login`.
 */
export function proxy(req: NextRequest) {
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", req.nextUrl.pathname);

  const res = NextResponse.next({ request: { headers: requestHeaders } });

  if (!req.cookies.get("pwt_sid")) {
    res.cookies.set("pwt_sid", crypto.randomUUID(), {
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      httpOnly: false,
      path: "/",
    });
  }
  return res;
}

export const config = {
  // Skip Next internals, the Stripe webhook (must not see Set-Cookie noise), and static assets.
  matcher: ["/((?!api/webhooks|_next/static|_next/image|favicon.ico).*)"],
};

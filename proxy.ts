import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 proxy (replaces the legacy `middleware.ts` convention).
 *
 * Responsibilities:
 *  1. Inject a long-lived `pwt_sid` cookie for traffic attribution.
 *  2. Forward `x-pathname` so server layouts can detect the URL (admin gate).
 *  3. 308 redirect legacy single-brand URLs to the new multi-brand routes
 *     (`/shop` → `/b/pawtrait-club/shop`).
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Backward-compat redirects: pre-multi-brand URLs.
  if (pathname === "/shop") {
    return NextResponse.redirect(new URL("/b/pawtrait-club/shop", req.url), 308);
  }
  if (pathname.startsWith("/shop/")) {
    const rest = pathname.slice("/shop/".length);
    return NextResponse.redirect(
      new URL(`/b/pawtrait-club/shop/${rest}`, req.url),
      308,
    );
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", pathname);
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

import { NextResponse } from "next/server";
import { adminCookieName } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/admin/login", req.url), 303);
  res.cookies.delete(adminCookieName());
  return res;
}

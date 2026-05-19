import { NextResponse } from "next/server";
import { adminCookieName, buildSessionToken, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const data = await req.formData();
  const password = (data.get("password") ?? "").toString();

  if (!verifyPassword(password)) {
    return NextResponse.redirect(new URL("/admin/login?err=1", req.url), 303);
  }

  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(adminCookieName(), buildSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours
  });
  return res;
}

export async function DELETE(req: Request) {
  const res = NextResponse.redirect(new URL("/admin/login", req.url), 303);
  res.cookies.delete(adminCookieName());
  return res;
}

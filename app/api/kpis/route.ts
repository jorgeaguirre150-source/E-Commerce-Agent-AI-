import { NextResponse } from "next/server";
import { getKpis, revenueLastNDays, trafficSourcesLast30d } from "@/lib/db";
import { isAdminAuthed } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    snapshot: getKpis(),
    revenue14d: revenueLastNDays(14),
    sources30d: trafficSourcesLast30d(),
  });
}

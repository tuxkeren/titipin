import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await query("SELECT 1 AS ok");
    return NextResponse.json({ status: "ok", app: "titipin", time: new Date().toISOString() });
  } catch (error) {
    console.error("health check failed", error);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createAdminSession, clearAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  const U = process.env.ADMIN_USERNAME || "admin1";
  const P = process.env.ADMIN_PASSWORD || "admin1";
  if (username === U && password === P) {
    createAdminSession();
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Invalid admin credentials" }, { status: 401 });
}

export async function DELETE() {
  clearAdminSession();
  return NextResponse.json({ ok: true });
}

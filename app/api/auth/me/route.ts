import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const u = getCurrentUser();
  if (!u) return NextResponse.json({ user: null });
  const { password, ...safe } = u;
  return NextResponse.json({ user: safe });
}

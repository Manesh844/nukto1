import { NextResponse } from "next/server";
import { Transactions } from "@/lib/mock-db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const u = getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ transactions: Transactions.list({ userId: u.id }) });
}

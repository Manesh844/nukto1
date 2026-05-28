import { NextRequest, NextResponse } from "next/server";
import { Transactions } from "@/lib/mock-db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const u = getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { amount, method, transactionRef, proofUrl } = await req.json();
  if (!amount || amount < 100) return NextResponse.json({ error: "Minimum deposit is Rs. 100" }, { status: 400 });
  if (!method || !transactionRef) return NextResponse.json({ error: "Method and transactionRef required" }, { status: 400 });

  const t = Transactions.create({
    userId: u.id, type: "deposit", amount, method, transactionRef, proofUrl,
    status: "pending",
  });
  return NextResponse.json({ transaction: t });
}

import { NextRequest, NextResponse } from "next/server";
import { Transactions } from "@/lib/mock-db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const u = getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { amount, method, accountNumber } = await req.json();
  if (!amount || amount < 500) return NextResponse.json({ error: "Minimum withdrawal is 500 coins" }, { status: 400 });
  if (u.walletBalance < amount) return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
  if (!method || !accountNumber) return NextResponse.json({ error: "Method and account required" }, { status: 400 });

  const t = Transactions.create({
    userId: u.id, type: "withdrawal", amount, method, accountNumber,
    status: "pending",
  });
  return NextResponse.json({ transaction: t });
}

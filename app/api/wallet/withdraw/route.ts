import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { amount, method, accountNumber } = await req.json();
    if (!amount || amount < 500) return NextResponse.json({ error: "Minimum withdrawal is 500 coins" }, { status: 400 });
    if (u.walletBalance < amount) return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    if (!method || !accountNumber) return NextResponse.json({ error: "Method and account required" }, { status: 400 });

    const t = await prisma.transaction.create({
      data: {
        userId: u.id,
        type: "withdrawal",
        amount: Number(amount),
        method,
        accountNumber,
        status: "pending",
      },
    });
    return NextResponse.json({ transaction: t });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

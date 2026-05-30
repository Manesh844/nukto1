import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { amount, method, transactionRef, proofUrl } = await req.json();
    if (!amount || amount < 100) return NextResponse.json({ error: "Minimum deposit is Rs. 100" }, { status: 400 });
    if (!method || !transactionRef) return NextResponse.json({ error: "Method and transactionRef required" }, { status: 400 });

    const t = await prisma.transaction.create({
      data: {
        userId: u.id,
        type: "deposit",
        amount: Number(amount),
        method,
        transactionRef,
        proofUrl: proofUrl || null,
        status: "pending",
      },
    });
    return NextResponse.json({ transaction: t });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

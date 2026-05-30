import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";
import { sendWalletWithdrawalProcessedEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const { action, note } = await req.json();
    const t = await prisma.transaction.findUnique({ where: { id: params.id } });
    if (!t || t.type !== "withdrawal") return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (action === "approve") {
      const u = await prisma.user.findUnique({ where: { id: t.userId } });
      if (!u || u.walletBalance < t.amount) return NextResponse.json({ error: "User has insufficient balance" }, { status: 400 });
      await prisma.$transaction([
        prisma.user.update({ where: { id: t.userId }, data: { walletBalance: { decrement: t.amount } } }),
        prisma.transaction.update({ where: { id: t.id }, data: { status: "approved", note } }),
      ]);
      sendWalletWithdrawalProcessedEmail(u.email, u.fullName, t.amount).catch(() => {});
    } else {
      await prisma.transaction.update({ where: { id: t.id }, data: { status: "rejected", note } });
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

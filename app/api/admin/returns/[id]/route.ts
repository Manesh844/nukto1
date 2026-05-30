import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";
import { sendReturnStatusEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { action, adminNotes, refundAmount } = await req.json();
  const r = await prisma.returnRequest.findUnique({
    where: { id: params.id },
    include: { user: true, order: true },
  });
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let updated;
  if (action === "approve") {
    updated = await prisma.returnRequest.update({
      where: { id: r.id },
      data: { status: "approved", adminNotes, refundAmount: refundAmount ?? r.order.totalAmount },
    });
    // Refund to wallet
    const amt = refundAmount ?? r.order.totalAmount;
    await prisma.$transaction([
      prisma.user.update({ where: { id: r.userId }, data: { walletBalance: { increment: amt } } }),
      prisma.transaction.create({
        data: {
          userId: r.userId, type: "refund", amount: amt, method: "nukta_wallet",
          status: "approved", note: `Return refund · order ${r.order.orderNumber}`,
        },
      }),
    ]);
  } else if (action === "reject") {
    updated = await prisma.returnRequest.update({
      where: { id: r.id }, data: { status: "rejected", adminNotes },
    });
  } else if (action === "complete") {
    updated = await prisma.returnRequest.update({
      where: { id: r.id }, data: { status: "completed", adminNotes },
    });
  } else {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  sendReturnStatusEmail(r.user.email, r.user.fullName, r.order.orderNumber, updated.status, adminNotes).catch(() => {});
  return NextResponse.json({ request: updated });
}

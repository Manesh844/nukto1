import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser, isAdminAuthed } from "@/lib/auth";
import {
  sendOrderShippedEmail, sendOrderDeliveredEmail, sendOrderCancelledEmail,
} from "@/lib/email";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";
const AFFILIATE_RATE = 0.05;

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const o = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, user: true, returnRequest: true },
  });
  if (!o) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const u = await getCurrentUser();
  if (!isAdminAuthed() && (!u || u.id !== o.userId)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ order: o });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    const before = await prisma.order.findUnique({ where: { id: params.id }, include: { user: true } });
    if (!before) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const data: any = {};
    ["orderStatus", "paymentStatus", "deliveryStatus", "trackingNumber", "trackingUrl", "adminNotes"].forEach((k) => {
      if (body[k] !== undefined) data[k] = body[k];
    });
    if (body.orderStatus === "shipped" && !before.shippedAt) data.shippedAt = new Date();
    if (body.orderStatus === "delivered" && !before.deliveredAt) data.deliveredAt = new Date();

    const o = await prisma.order.update({ where: { id: params.id }, data });

    // Status-change emails
    if (before.orderStatus !== "shipped" && o.orderStatus === "shipped")
      sendOrderShippedEmail(before.user.email, before.user.fullName, o.orderNumber, o.trackingNumber || undefined).catch(() => {});
    if (before.orderStatus !== "delivered" && o.orderStatus === "delivered")
      sendOrderDeliveredEmail(before.user.email, before.user.fullName, o.orderNumber).catch(() => {});
    if (before.orderStatus !== "cancelled" && o.orderStatus === "cancelled") {
      // Refund wallet payment if applicable
      if (o.paymentMethod === "nukta_wallet" && o.paymentStatus === "verified") {
        await prisma.$transaction([
          prisma.user.update({ where: { id: o.userId }, data: { walletBalance: { increment: o.totalAmount } } }),
          prisma.transaction.create({
            data: {
              userId: o.userId, type: "refund", amount: o.totalAmount, method: "nukta_wallet",
              status: "approved", note: `Cancelled order ${o.orderNumber}`,
            },
          }),
        ]);
      }
      sendOrderCancelledEmail(before.user.email, before.user.fullName, o.orderNumber).catch(() => {});
    }

    // Affiliate commission when payment is verified for the first time
    if (before.paymentStatus !== "verified" && o.paymentStatus === "verified") {
      const buyer = await prisma.user.findUnique({ where: { id: o.userId } });
      if (buyer?.referredById) {
        const amount = Math.round(o.totalAmount * AFFILIATE_RATE);
        await prisma.$transaction([
          prisma.affiliateCommission.create({
            data: { affiliateId: buyer.referredById, orderId: o.id, amount, status: "credited" },
          }),
          prisma.user.update({
            where: { id: buyer.referredById },
            data: { walletBalance: { increment: amount }, affiliateEarnings: { increment: amount } },
          }),
          prisma.transaction.create({
            data: {
              userId: buyer.referredById, type: "affiliate", amount, method: "nukta_wallet",
              status: "approved", note: `5% affiliate commission · ${o.orderNumber}`,
            },
          }),
        ]);
      }
    }

    audit("order.update", { userId: before.userId, entityType: "Order", entityId: o.id, oldValues: { orderStatus: before.orderStatus }, newValues: { orderStatus: o.orderStatus } });
    return NextResponse.json({ order: o });
  } catch (e: any) {
    console.error("[orders PUT]", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

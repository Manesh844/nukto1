import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser, isAdminAuthed } from "@/lib/auth";
import { verifyCaptcha } from "@/lib/captcha";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { sendOrderConfirmationEmail, sendLowStockAlertEmail } from "@/lib/email";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

function orderNumber() {
  return "NUK-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

export async function GET() {
  if (isAdminAuthed()) {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true, user: { select: { fullName: true, email: true, username: true } } },
      take: 500,
    });
    return NextResponse.json({ orders });
  }
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: { userId: u.id }, orderBy: { createdAt: "desc" }, include: { items: true },
  });
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!u.isEmailVerified) return NextResponse.json({ error: "Please verify your email before placing an order" }, { status: 403 });

  try {
    const ip = getClientIp(req);
    if (!rateLimit(`order:${u.id}`, 5, 60_000).ok) return NextResponse.json({ error: "Too many orders, slow down" }, { status: 429 });

    const body = await req.json();
    if (!(await verifyCaptcha(body.captchaToken, ip))) return NextResponse.json({ error: "Captcha failed" }, { status: 400 });
    if (!Array.isArray(body.items) || body.items.length === 0) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

    const productIds = body.items.map((i: any) => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const pMap = new Map(products.map((p) => [p.id, p]));

    // Stock check
    for (const it of body.items) {
      const p = pMap.get(it.productId);
      if (!p) return NextResponse.json({ error: `Product not found: ${it.productId}` }, { status: 400 });
      if (p.trackInventory && p.stock < it.quantity) {
        return NextResponse.json({ error: `Only ${p.stock} available for ${p.title}` }, { status: 400 });
      }
    }

    // Coupon (optional)
    let couponId: string | null = null;
    let discountAmount = 0;
    if (body.couponCode) {
      const c = await prisma.coupon.findUnique({ where: { code: body.couponCode.toUpperCase() } });
      if (c && c.isActive) {
        couponId = c.id;
        discountAmount = c.discountType === "percentage"
          ? Math.round((body.subtotal * c.discountValue) / 100)
          : c.discountValue;
        if (c.maxDiscountAmount && discountAmount > c.maxDiscountAmount) discountAmount = c.maxDiscountAmount;
      }
    }

    const totalAmount = Math.max(0, body.subtotal - discountAmount);

    if (body.paymentMethod === "nukta_wallet" && u.walletBalance < totalAmount) {
      return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
    }

    const order = await prisma.$transaction(async (tx) => {
      const o = await tx.order.create({
        data: {
          orderNumber: orderNumber(),
          userId: u.id,
          orderStatus: body.paymentMethod === "nukta_wallet" ? "processing" : "pending",
          paymentStatus: body.paymentMethod === "nukta_wallet" ? "verified" : "pending",
          paymentMethod: body.paymentMethod,
          paymentProofUrl: body.paymentProofUrl || null,
          transactionId: body.transactionId || null,
          subtotal: body.subtotal,
          discountAmount,
          totalAmount,
          couponId,
          deliveryName: body.deliveryName,
          deliveryPhone: body.deliveryPhone,
          deliveryAddress: body.deliveryAddress,
          deliveryCity: body.deliveryCity,
          deliveryProvince: body.deliveryProvince,
          postalCode: body.postalCode || null,
          deliveryNote: body.deliveryNote || null,
          items: {
            create: body.items.map((it: any) => {
              const p = pMap.get(it.productId)!;
              return {
                productId: it.productId,
                productName: p.title,
                emoji: p.emoji,
                imageUrl: p.images?.[0] || null,
                quantity: it.quantity,
                price: it.price,
              };
            }),
          },
        },
        include: { items: true },
      });

      for (const it of body.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: {
            stock: { decrement: it.quantity },
            totalSold: { increment: it.quantity },
            totalOrders: { increment: 1 },
          },
        });
      }

      if (couponId) await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });

      if (body.paymentMethod === "nukta_wallet") {
        await tx.user.update({ where: { id: u.id }, data: { walletBalance: { decrement: totalAmount } } });
        await tx.transaction.create({
          data: {
            userId: u.id, type: "purchase", amount: totalAmount, method: "nukta_wallet",
            status: "approved", note: `Order ${o.orderNumber}`,
          },
        });
      }

      // Clear DB cart
      await tx.cart.deleteMany({ where: { userId: u.id } });

      return o;
    });

    // Post-order async actions (don't block response)
    sendOrderConfirmationEmail(u.email, u.fullName, order.orderNumber, order.items, order.totalAmount).catch(() => {});
    audit("order.create", { userId: u.id, entityType: "Order", entityId: order.id });

    // Low-stock alerts
    for (const it of body.items) {
      const p = await prisma.product.findUnique({ where: { id: it.productId } });
      if (p && p.stock <= p.lowStockThreshold) {
        sendLowStockAlertEmail(p.title, p.stock).catch(() => {});
      }
    }

    return NextResponse.json({ order });
  } catch (e: any) {
    console.error("[orders POST]", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

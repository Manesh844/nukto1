import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") || "").trim().toUpperCase();
  const subtotal = Number(url.searchParams.get("subtotal") || 0);
  if (!code) return NextResponse.json({ error: "Code required" }, { status: 400 });

  const u = await getCurrentUser();
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) return NextResponse.json({ error: "Invalid coupon" }, { status: 404 });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return NextResponse.json({ error: "Coupon expired" }, { status: 400 });
  if (coupon.startsAt && coupon.startsAt > new Date()) return NextResponse.json({ error: "Coupon not active yet" }, { status: 400 });
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return NextResponse.json({ error: "Coupon usage limit reached" }, { status: 400 });
  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
    return NextResponse.json({ error: `Minimum order Rs. ${coupon.minOrderAmount.toLocaleString("en-PK")}` }, { status: 400 });
  }
  if (u && coupon.perUserLimit) {
    const used = await prisma.order.count({ where: { userId: u.id, couponId: coupon.id } });
    if (used >= coupon.perUserLimit) return NextResponse.json({ error: "You've already used this coupon" }, { status: 400 });
  }

  let discount = coupon.discountType === "percentage"
    ? (subtotal * coupon.discountValue) / 100
    : coupon.discountValue;
  if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) discount = coupon.maxDiscountAmount;

  return NextResponse.json({
    coupon: { id: coupon.id, code: coupon.code, discountType: coupon.discountType, discountValue: coupon.discountValue },
    discount: Math.round(discount),
  });
}

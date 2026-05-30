import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeText } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

async function recalcProductRating(productId: string) {
  const agg = await prisma.productReview.aggregate({
    where: { productId, isApproved: true },
    _avg: { rating: true },
    _count: true,
  });
  await prisma.product.update({
    where: { id: productId },
    data: { avgRating: agg._avg.rating || 0, reviewCount: agg._count },
  });
}

export async function GET(req: NextRequest) {
  const productId = new URL(req.url).searchParams.get("productId");
  if (!productId) return NextResponse.json({ error: "productId required" }, { status: 400 });
  const reviews = await prisma.productReview.findMany({
    where: { productId, isApproved: true },
    include: { user: { select: { fullName: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const rating = Math.max(1, Math.min(5, Number(body.rating)));

    // Verified purchase check
    const orderItem = await prisma.orderItem.findFirst({
      where: { productId: body.productId, order: { userId: u.id, orderStatus: "delivered" } },
    });

    const r = await prisma.productReview.upsert({
      where: { productId_userId: { productId: body.productId, userId: u.id } },
      create: {
        productId: body.productId,
        userId: u.id,
        rating,
        title: sanitizeText(body.title || "", 100),
        comment: sanitizeText(body.comment || "", 1000),
        isVerifiedPurchase: !!orderItem,
        isApproved: true, // auto-approve for now; admin can moderate via /admin/reviews
      },
      update: {
        rating,
        title: sanitizeText(body.title || "", 100),
        comment: sanitizeText(body.comment || "", 1000),
      },
    });
    await recalcProductRating(body.productId);
    return NextResponse.json({ review: r });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

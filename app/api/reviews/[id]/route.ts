import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser, isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const review = await prisma.productReview.findUnique({ where: { id: params.id } });
  if (!review) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const u = await getCurrentUser();
  if (!isAdminAuthed() && (!u || u.id !== review.userId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await prisma.productReview.delete({ where: { id: params.id } });
  // Recompute
  const agg = await prisma.productReview.aggregate({
    where: { productId: review.productId, isApproved: true },
    _avg: { rating: true }, _count: true,
  });
  await prisma.product.update({
    where: { id: review.productId },
    data: { avgRating: agg._avg.rating || 0, reviewCount: agg._count },
  });
  return NextResponse.json({ ok: true });
}

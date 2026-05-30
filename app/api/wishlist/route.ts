import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ items: [] });
  const items = await prisma.wishlist.findMany({
    where: { userId: u.id },
    include: { product: { select: { id: true, title: true, price: true, originalPrice: true, emoji: true, images: true, stock: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { productId } = await req.json();
  if (!productId) return NextResponse.json({ error: "productId required" }, { status: 400 });
  await prisma.wishlist.upsert({
    where: { userId_productId: { userId: u.id, productId } },
    create: { userId: u.id, productId },
    update: {},
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { productId } = await req.json();
  if (productId) await prisma.wishlist.deleteMany({ where: { userId: u.id, productId } });
  else await prisma.wishlist.deleteMany({ where: { userId: u.id } });
  return NextResponse.json({ ok: true });
}

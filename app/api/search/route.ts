import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (q.length < 1) return NextResponse.json({ products: [], categories: [] });

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "active",
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 6,
      select: { id: true, title: true, price: true, emoji: true, slug: true },
    }),
    prisma.category.findMany({
      where: { name: { contains: q, mode: "insensitive" }, status: "active" },
      take: 4,
      select: { id: true, name: true, slug: true, icon: true },
    }),
  ]);

  return NextResponse.json({ products, categories });
}

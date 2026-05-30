import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { calcDiscountPercent } from "@/lib/targeting";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") || undefined;
    const cat = url.searchParams.get("cat") || undefined;
    const sort = url.searchParams.get("sort") || "newest";

    const where: any = { status: "active" };
    if (cat) where.categoryId = cat;
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    const orderBy: any =
      sort === "price_asc"  ? { price: "asc" } :
      sort === "price_desc" ? { price: "desc" } :
      sort === "popular"    ? { totalSold: "desc" } :
                              { createdAt: "desc" };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: { category: true },
      take: 200,
    });
    return NextResponse.json({ products });
  } catch (e: any) {
    console.error("[products GET]", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    let slug = body.slug || slugify(body.title);
    // ensure unique slug
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

    const price = Number(body.price);
    const originalPrice = body.originalPrice ? Number(body.originalPrice) : null;

    const p = await prisma.product.create({
      data: {
        title: body.title,
        slug,
        description: body.description || "",
        price,
        originalPrice,
        nuktaCoinPrice: body.nuktaCoinPrice ? Number(body.nuktaCoinPrice) : null,
        stock: Number(body.stock || 0),
        images: body.images || [],
        emoji: body.emoji || "📦",
        categoryId: body.categoryId,
        status: body.status || "active",
        isFeatured: !!body.isFeatured,
        targetGender: body.targetGender || "all",
        targetAgeMin: body.targetAgeMin ? Number(body.targetAgeMin) : 13,
        targetAgeMax: body.targetAgeMax ? Number(body.targetAgeMax) : 65,
        targetCities: body.targetCities || [],
        targetProvinces: body.targetProvinces || [],
        discountPercent: calcDiscountPercent(price, originalPrice),
      },
    });
    return NextResponse.json({ product: p });
  } catch (e: any) {
    console.error("[products POST]", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

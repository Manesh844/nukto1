import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET — list products with their targeting (with optional filter)
export async function GET(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const url = new URL(req.url);
  const filter = url.searchParams.get("filter") || "all";
  const categoryId = url.searchParams.get("categoryId") || undefined;

  const where: any = {};
  if (categoryId) where.categoryId = categoryId;
  if (filter === "male")    where.targetGender = "male";
  if (filter === "female")  where.targetGender = "female";
  if (filter === "all_g")   where.targetGender = "all";
  if (filter === "city")    where.targetCities = { isEmpty: false };

  const products = await prisma.product.findMany({
    where,
    include: { category: { select: { id: true, name: true } } },
    orderBy: { title: "asc" },
  });

  let filtered = products;
  if (filter === "untargeted") {
    filtered = products.filter(
      (p) =>
        p.targetGender === "all" &&
        p.targetAgeMin <= 13 &&
        p.targetAgeMax >= 65 &&
        p.targetCities.length === 0 &&
        p.targetProvinces.length === 0
    );
  } else if (filter === "targeted") {
    filtered = products.filter(
      (p) =>
        !(p.targetGender === "all" &&
          p.targetAgeMin <= 13 &&
          p.targetAgeMax >= 65 &&
          p.targetCities.length === 0 &&
          p.targetProvinces.length === 0)
    );
  }

  return NextResponse.json({ products: filtered });
}

// POST — bulk update targeting on multiple product IDs
export async function POST(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    const { productIds, targetGender, targetAgeMin, targetAgeMax, targetCities, targetProvinces } = body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json({ error: "Provide at least one productId" }, { status: 400 });
    }

    const data: any = {};
    if (targetGender !== undefined) data.targetGender = targetGender;
    if (targetAgeMin !== undefined) data.targetAgeMin = Number(targetAgeMin);
    if (targetAgeMax !== undefined) data.targetAgeMax = Number(targetAgeMax);
    if (Array.isArray(targetCities)) data.targetCities = targetCities;
    if (Array.isArray(targetProvinces)) data.targetProvinces = targetProvinces;

    const result = await prisma.product.updateMany({
      where: { id: { in: productIds } },
      data,
    });

    return NextResponse.json({ updated: result.count });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

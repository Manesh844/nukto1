import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";
import { calcDiscountPercent } from "@/lib/targeting";

export const dynamic = "force-dynamic";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const p = await prisma.product.findUnique({
    where: { id: params.id },
    include: { category: true },
  });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product: p });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    const data: any = {};
    const allowed = ["title","description","price","originalPrice","nuktaCoinPrice","stock","images","emoji","categoryId","status","isFeatured","targetGender","targetAgeMin","targetAgeMax","targetCities","targetProvinces","slug"];
    for (const k of allowed) {
      if (body[k] !== undefined) data[k] = body[k];
    }
    ["price","originalPrice","nuktaCoinPrice","stock","targetAgeMin","targetAgeMax"].forEach((k) => {
      if (data[k] !== undefined && data[k] !== null) data[k] = Number(data[k]);
    });

    // Recompute discount % if price or originalPrice changed
    if (data.price !== undefined || data.originalPrice !== undefined) {
      const current = await prisma.product.findUnique({ where: { id: params.id } });
      const price = data.price ?? current?.price ?? 0;
      const original = data.originalPrice ?? current?.originalPrice ?? null;
      data.discountPercent = calcDiscountPercent(price, original);
    }

    const p = await prisma.product.update({ where: { id: params.id }, data });
    return NextResponse.json({ product: p });
  } catch (e: any) {
    console.error("[products PUT]", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    await prisma.product.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

// PUT — apply targeting to ALL products in a category
export async function PUT(req: NextRequest, { params }: { params: { categoryId: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    const data: any = {};
    if (body.targetGender !== undefined) data.targetGender = body.targetGender;
    if (body.targetAgeMin !== undefined) data.targetAgeMin = Number(body.targetAgeMin);
    if (body.targetAgeMax !== undefined) data.targetAgeMax = Number(body.targetAgeMax);
    if (Array.isArray(body.targetCities)) data.targetCities = body.targetCities;
    if (Array.isArray(body.targetProvinces)) data.targetProvinces = body.targetProvinces;

    const result = await prisma.product.updateMany({
      where: { categoryId: params.categoryId },
      data,
    });
    return NextResponse.json({ updated: result.count });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

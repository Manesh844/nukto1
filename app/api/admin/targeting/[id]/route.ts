import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

// PUT — update targeting for a single product
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    const data: any = {};
    if (body.targetGender !== undefined) data.targetGender = body.targetGender;
    if (body.targetAgeMin !== undefined) data.targetAgeMin = Number(body.targetAgeMin);
    if (body.targetAgeMax !== undefined) data.targetAgeMax = Number(body.targetAgeMax);
    if (Array.isArray(body.targetCities)) data.targetCities = body.targetCities;
    if (Array.isArray(body.targetProvinces)) data.targetProvinces = body.targetProvinces;

    const p = await prisma.product.update({ where: { id: params.id }, data });
    return NextResponse.json({ product: p });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

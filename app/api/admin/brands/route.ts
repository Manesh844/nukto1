import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ brands });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const b = await prisma.brand.create({
    data: {
      name: body.name,
      slug: body.slug || slugify(body.name),
      logoUrl: body.logoUrl || null,
      description: body.description || null,
      isActive: body.isActive ?? true,
    },
  });
  return NextResponse.json({ brand: b });
}

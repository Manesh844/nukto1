import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = await prisma.category.findMany({
    where: { status: "active" },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    const c = await prisma.category.create({
      data: {
        name: body.name,
        slug: body.slug || slugify(body.name),
        description: body.description,
        imageUrl: body.imageUrl,
        icon: body.icon || "📦",
        parentId: body.parentId || null,
        sortOrder: Number(body.sortOrder || 0),
        status: body.status || "active",
      },
    });
    return NextResponse.json({ category: c });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

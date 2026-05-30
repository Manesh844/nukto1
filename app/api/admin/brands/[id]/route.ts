import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const b = await prisma.brand.update({ where: { id: params.id }, data: body });
  return NextResponse.json({ brand: b });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const inUse = await prisma.product.count({ where: { brandId: params.id } });
  if (inUse > 0) return NextResponse.json({ error: `Brand has ${inUse} products` }, { status: 400 });
  await prisma.brand.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

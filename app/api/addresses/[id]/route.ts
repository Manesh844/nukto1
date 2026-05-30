import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const a = await prisma.address.findUnique({ where: { id: params.id } });
  if (!a || a.userId !== u.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  if (body.isDefault) await prisma.address.updateMany({ where: { userId: u.id }, data: { isDefault: false } });
  const updated = await prisma.address.update({ where: { id: params.id }, data: body });
  return NextResponse.json({ address: updated });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const a = await prisma.address.findUnique({ where: { id: params.id } });
  if (!a || a.userId !== u.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await prisma.address.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

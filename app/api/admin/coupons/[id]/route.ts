import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const data: any = {};
  ["description","discountType","discountValue","minOrderAmount","maxDiscountAmount","usageLimit","perUserLimit","isActive"].forEach(k => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  ["discountValue","minOrderAmount","maxDiscountAmount","usageLimit","perUserLimit"].forEach(k => {
    if (data[k] !== undefined && data[k] !== null) data[k] = Number(data[k]);
  });
  if (body.startsAt !== undefined) data.startsAt = body.startsAt ? new Date(body.startsAt) : null;
  if (body.expiresAt !== undefined) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
  const c = await prisma.coupon.update({ where: { id: params.id }, data });
  return NextResponse.json({ coupon: c });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await prisma.coupon.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

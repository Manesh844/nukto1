import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { action } = await req.json(); // "approve" | "reject"
  const r = await prisma.productReview.update({
    where: { id: params.id },
    data: { isApproved: action === "approve" },
  });
  return NextResponse.json({ review: r });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await prisma.productReview.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

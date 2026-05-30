import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const deposits = await prisma.transaction.findMany({
    where: { type: "deposit" },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { fullName: true, username: true } } },
  });
  return NextResponse.json({ deposits });
}

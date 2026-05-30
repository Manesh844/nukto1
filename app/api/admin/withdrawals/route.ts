import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const withdrawals = await prisma.transaction.findMany({
    where: { type: "withdrawal" },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { fullName: true, username: true } } },
  });
  return NextResponse.json({ withdrawals });
}

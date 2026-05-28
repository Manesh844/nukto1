import { NextRequest, NextResponse } from "next/server";
import { Transactions, Users } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { action, note } = await req.json();
  const t = Transactions.get(params.id);
  if (!t || t.type !== "withdrawal") return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (action === "approve") {
    const u = Users.get(t.userId);
    if (!u || u.walletBalance < t.amount) return NextResponse.json({ error: "User has insufficient balance" }, { status: 400 });
    Users.update(u.id, { walletBalance: u.walletBalance - t.amount });
    Transactions.update(t.id, { status: "approved", note });
  } else {
    Transactions.update(t.id, { status: "rejected", note });
  }
  return NextResponse.json({ ok: true });
}

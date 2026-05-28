import { NextResponse } from "next/server";
import { Transactions, Users } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const txs = Transactions.list({ type: "withdrawal" }).map(t => ({
    ...t, user: Users.get(t.userId) ? { fullName: Users.get(t.userId)!.fullName, username: Users.get(t.userId)!.username } : null,
  }));
  return NextResponse.json({ withdrawals: txs });
}

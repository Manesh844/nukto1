import { NextResponse } from "next/server";
import { Users } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const users = Users.list().map(({ password, ...u }) => u);
  return NextResponse.json({ users });
}

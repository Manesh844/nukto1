import { NextRequest, NextResponse } from "next/server";
import { Users } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const u = Users.update(params.id, body);
  if (!u) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { password, ...safe } = u;
  return NextResponse.json({ user: safe });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ ok: Users.remove(params.id) });
}

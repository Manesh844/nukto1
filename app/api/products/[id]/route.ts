import { NextRequest, NextResponse } from "next/server";
import { Products } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const p = Products.get(params.id);
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product: p });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const p = Products.update(params.id, body);
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product: p });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const ok = Products.remove(params.id);
  return NextResponse.json({ ok });
}

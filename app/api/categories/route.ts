import { NextRequest, NextResponse } from "next/server";
import { Categories } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() { return NextResponse.json({ categories: Categories.list() }); }

export async function POST(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const c = Categories.create({
    name: body.name, slug: body.slug || slugify(body.name),
    description: body.description, imageUrl: body.imageUrl, icon: body.icon || "📦",
    status: body.status || "active",
  });
  return NextResponse.json({ category: c });
}

import { NextRequest, NextResponse } from "next/server";
import { Products } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") || undefined;
  const cat = url.searchParams.get("cat") || undefined;
  return NextResponse.json({ products: Products.list({ q, categoryId: cat }) });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const p = Products.create({
    title: body.title, description: body.description || "", price: body.price,
    originalPrice: body.originalPrice, nuktaCoinPrice: body.nuktaCoinPrice,
    stock: body.stock ?? 0, images: body.images || [], emoji: body.emoji || "📦",
    categoryId: body.categoryId, status: body.status || "active",
  });
  return NextResponse.json({ product: p });
}

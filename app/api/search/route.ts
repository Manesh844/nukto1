import { NextRequest, NextResponse } from "next/server";
import { Products, Categories } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (q.length < 1) return NextResponse.json({ products: [], categories: [] });
  const lower = q.toLowerCase();

  const products = Products.list({ status: "active" })
    .filter(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        (p.description || "").toLowerCase().includes(lower)
    )
    .slice(0, 6)
    .map((p) => ({ id: p.id, title: p.title, price: p.price, emoji: p.emoji }));

  const categories = Categories.list()
    .filter((c) => c.name.toLowerCase().includes(lower))
    .slice(0, 4)
    .map((c) => ({ id: c.id, name: c.name, slug: c.slug, icon: c.icon }));

  return NextResponse.json({ products, categories });
}

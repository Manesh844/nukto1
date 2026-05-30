import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { calcDiscountPercent } from "@/lib/targeting";

export const dynamic = "force-dynamic";

// Minimal CSV parser (handles quoted fields)
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") { cur.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (field !== "" || cur.length) { cur.push(field); rows.push(cur); cur = []; field = ""; }
        if (c === "\r" && text[i + 1] === "\n") i++;
      }
      else field += c;
    }
  }
  if (field !== "" || cur.length) { cur.push(field); rows.push(cur); }
  return rows.filter(r => r.some(c => c.trim()));
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
    const text = await file.text();
    const rows = parseCsv(text);
    if (rows.length < 2) return NextResponse.json({ error: "Empty CSV" }, { status: 400 });

    const header = rows[0].map(h => h.trim().toLowerCase());
    const idx = (name: string) => header.indexOf(name);
    const required = ["title", "price", "category"];
    for (const r of required) if (idx(r) < 0) return NextResponse.json({ error: `Missing column: ${r}` }, { status: 400 });

    const categories = await prisma.category.findMany();
    const catBySlugOrName = new Map<string, string>();
    categories.forEach(c => {
      catBySlugOrName.set(c.slug.toLowerCase(), c.id);
      catBySlugOrName.set(c.name.toLowerCase(), c.id);
    });

    let created = 0, errors: { row: number; error: string }[] = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      try {
        const title = r[idx("title")]?.trim();
        if (!title) throw new Error("Missing title");
        const price = Number(r[idx("price")]);
        if (!price) throw new Error("Invalid price");
        const catKey = r[idx("category")]?.trim().toLowerCase();
        const categoryId = catBySlugOrName.get(catKey);
        if (!categoryId) throw new Error(`Unknown category: ${catKey}`);

        const originalPrice = idx("originalprice") >= 0 ? Number(r[idx("originalprice")]) || null : null;
        const stock = idx("stock") >= 0 ? Number(r[idx("stock")]) || 0 : 0;
        const description = idx("description") >= 0 ? r[idx("description")] : "";
        const images = idx("images") >= 0 ? r[idx("images")].split("|").map(s => s.trim()).filter(Boolean) : [];
        const targetGender = idx("targetgender") >= 0 ? r[idx("targetgender")] || "all" : "all";
        const targetAgeMin = idx("targetagemin") >= 0 ? Number(r[idx("targetagemin")]) || 13 : 13;
        const targetAgeMax = idx("targetagemax") >= 0 ? Number(r[idx("targetagemax")]) || 65 : 65;
        const targetCities = idx("targetcities") >= 0 ? r[idx("targetcities")].split("|").map(s => s.trim()).filter(Boolean) : [];

        let slug = slugify(title);
        if (await prisma.product.findUnique({ where: { slug } })) slug += "-" + Date.now().toString(36).slice(-4);

        await prisma.product.create({
          data: {
            title, slug, description, price, originalPrice, stock,
            images, categoryId, status: "active", emoji: "📦",
            targetGender, targetAgeMin, targetAgeMax, targetCities, targetProvinces: [],
            discountPercent: calcDiscountPercent(price, originalPrice),
          },
        });
        created++;
      } catch (e: any) {
        errors.push({ row: i + 1, error: e.message });
      }
    }
    return NextResponse.json({ created, errors });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

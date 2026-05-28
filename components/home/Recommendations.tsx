import Link from "next/link";
import { Sparkles } from "lucide-react";
import ProductGrid from "@/components/products/ProductGrid";
import { Products, Categories } from "@/lib/mock-db";
import { getCurrentUser } from "@/lib/auth";

/**
 * Personalized recommendations based on gender + city.
 * Mappings are intentionally simple — replace with a real algo when you have order history.
 */
export default function Recommendations() {
  const u = getCurrentUser();
  if (!u) return null;

  const cats = Categories.list();
  const allProducts = Products.list({ status: "active" });

  const preferredSlugs =
    u.gender === "Female"
      ? ["fashion", "beauty", "home", "audio"]
      : u.gender === "Male"
      ? ["mobiles", "laptops", "gaming", "audio"]
      : ["audio", "mobiles", "fashion", "home"];

  const preferredCatIds = cats.filter((c) => preferredSlugs.includes(c.slug)).map((c) => c.id);

  const scored = allProducts
    .map((p) => ({
      p,
      score:
        (preferredCatIds.includes(p.categoryId) ? 10 : 0) +
        (p.originalPrice ? 3 : 0) + // discounted items get a bump
        (p.stock > 10 ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ p }) => p);

  if (scored.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1240px] px-5 py-10">
      <div className="flex items-end justify-between mb-5">
        <div>
          <h2 className="section-title flex items-center gap-2">
            <Sparkles size={22} className="text-gold-brand" /> Recommended For You
          </h2>
          <p className="text-sm text-ink-secondary mt-1">Hand-picked based on your profile · {u.city}</p>
        </div>
        <Link href="/products" className="text-sm font-semibold text-emerald-brand">See all →</Link>
      </div>
      <ProductGrid products={scored} categories={cats} />
    </section>
  );
}

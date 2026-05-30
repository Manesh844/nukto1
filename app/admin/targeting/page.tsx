import prisma from "@/lib/prisma";
import { getTargetingOverview } from "@/lib/targeting";
import TargetingClient from "./TargetingClient";

export const dynamic = "force-dynamic";

export default async function TargetingPage() {
  const [products, categories, stats] = await Promise.all([
    prisma.product.findMany({
      include: { category: { select: { id: true, name: true } } },
      orderBy: { title: "asc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    getTargetingOverview(),
  ]);

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">🎯 Target Audience Manager</h1>
        <p className="text-sm text-ink-secondary mt-1">Decide which products are shown to which users based on gender, age, city &amp; province.</p>
      </div>
      <TargetingClient
        products={products.map((p) => ({
          id: p.id,
          title: p.title,
          emoji: p.emoji || "📦",
          price: p.price,
          discountPercent: p.discountPercent,
          stock: p.stock,
          totalSold: p.totalSold,
          categoryId: p.categoryId,
          categoryName: p.category?.name || "—",
          targetGender: p.targetGender,
          targetAgeMin: p.targetAgeMin,
          targetAgeMax: p.targetAgeMax,
          targetCities: p.targetCities,
          targetProvinces: p.targetProvinces,
        }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        stats={stats}
      />
    </div>
  );
}

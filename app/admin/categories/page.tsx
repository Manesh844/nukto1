import prisma from "@/lib/prisma";
import CategoriesClient from "./CategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Categories</h1>
      <p className="text-sm text-ink-secondary mb-6">{categories.length} categor{categories.length === 1 ? "y" : "ies"}</p>
      <CategoriesClient
        categories={categories.map((c) => ({
          id: c.id, name: c.name, slug: c.slug, icon: c.icon || "", status: c.status,
          sortOrder: c.sortOrder, productCount: c._count.products,
        }))}
      />
    </div>
  );
}

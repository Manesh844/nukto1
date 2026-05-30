import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const c = await prisma.category.findUnique({ where: { slug: params.slug } });
  if (!c) notFound();
  const [products, cats] = await Promise.all([
    prisma.product.findMany({
      where: { categoryId: c.id, status: "active" },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ where: { status: "active" }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 pt-10 pb-16">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{c.icon}</span>
          <h1 className="section-title">{c.name}</h1>
        </div>
        <p className="text-ink-secondary text-sm mb-6">{products.length} product{products.length !== 1 && "s"}</p>
        <ProductGrid products={products as any} categories={cats as any} />
      </section>
    </SiteShell>
  );
}

import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BrandPage({ params }: { params: { slug: string } }) {
  const brand = await prisma.brand.findUnique({ where: { slug: params.slug } });
  if (!brand) notFound();
  const [products, cats] = await Promise.all([
    prisma.product.findMany({
      where: { brandId: brand.id, status: "active" },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ where: { status: "active" }, orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <div className="flex items-center gap-4 mb-6">
          {brand.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt={brand.name} className="h-16 w-16 object-contain" />
          )}
          <div>
            <h1 className="section-title">{brand.name}</h1>
            {brand.description && <p className="text-sm text-ink-secondary">{brand.description}</p>}
          </div>
        </div>
        <ProductGrid products={products as any} categories={cats as any} />
      </section>
    </SiteShell>
  );
}

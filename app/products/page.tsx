import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import ProductFilters from "@/components/products/ProductFilters";
import prisma from "@/lib/prisma";
import { safe } from "@/lib/safe-query";

export const dynamic = "force-dynamic";
export const metadata = { title: "All Products" };

const PAGE_SIZE = 12;

export default async function AllProductsPage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const page = Math.max(1, Number(searchParams.page || 1));
  const where: any = { status: "active" };
  if (searchParams.cat) where.categoryId = searchParams.cat;
  if (searchParams.brand) where.brandId = searchParams.brand;
  if (searchParams.minPrice || searchParams.maxPrice) {
    where.price = {};
    if (searchParams.minPrice) where.price.gte = Number(searchParams.minPrice);
    if (searchParams.maxPrice) where.price.lte = Number(searchParams.maxPrice);
  }
  if (searchParams.minRating) where.avgRating = { gte: Number(searchParams.minRating) };
  if (searchParams.inStock === "1") where.stock = { gt: 0 };
  if (searchParams.q) {
    where.OR = [
      { title: { contains: searchParams.q, mode: "insensitive" } },
      { description: { contains: searchParams.q, mode: "insensitive" } },
    ];
  }

  const orderBy: any =
    searchParams.sort === "price_asc"  ? { price: "asc" } :
    searchParams.sort === "price_desc" ? { price: "desc" } :
    searchParams.sort === "popular"    ? { totalSold: "desc" } :
    searchParams.sort === "rating"     ? { avgRating: "desc" } :
    searchParams.sort === "discount"   ? { discountPercent: "desc" } :
                                          { createdAt: "desc" };

  const products = await safe(
    () => prisma.product.findMany({
      where, orderBy, include: { category: true },
      skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
    }),
    [] as any[]
  );
  const total = await safe(() => prisma.product.count({ where }), 0);
  const cats = await safe(
    () => prisma.category.findMany({ where: { status: "active" }, orderBy: { sortOrder: "asc" } }),
    []
  );
  const brands = await safe(
    () => prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    []
  );

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
  const buildHref = (p: number) => {
    const u = new URLSearchParams(searchParams as any);
    u.set("page", String(p));
    return `/products?${u.toString()}`;
  };

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 pt-10 pb-16">
        <h1 className="section-title mb-2">All Products</h1>
        <p className="text-ink-secondary text-sm mb-6">
          {searchParams.q ? `Results for "${searchParams.q}" — ` : ""}{total} item{total !== 1 && "s"}
        </p>
        <div className="grid lg:grid-cols-[260px_1fr] gap-6">
          <ProductFilters categories={cats.map(c => ({ id: c.id, name: c.name, icon: c.icon }))} brands={brands.map(b => ({ id: b.id, name: b.name }))} />
          <div>
            <ProductGrid products={products as any} categories={cats as any} />
            {totalPages > 1 && (
              <div className="flex justify-center gap-1 mt-8">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const p = i + 1;
                  const active = p === page;
                  return (
                    <a key={p} href={buildHref(p)} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${active ? "bg-emerald-brand text-white" : ""}`} style={!active ? { background: "var(--bg-elev)", border: "1px solid var(--border)" } : {}}>
                      {p}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

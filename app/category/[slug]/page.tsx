import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import { Categories, Products } from "@/lib/mock-db";

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const c = Categories.getBySlug(params.slug);
  if (!c) notFound();
  const products = Products.list({ categoryId: c.id, status: "active" });
  const cats = Categories.list();

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 pt-10 pb-16">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{c.icon}</span>
          <h1 className="section-title">{c.name}</h1>
        </div>
        <p className="text-ink-secondary text-sm mb-6">{products.length} product{products.length !== 1 && "s"}</p>
        <ProductGrid products={products} categories={cats} />
      </section>
    </SiteShell>
  );
}

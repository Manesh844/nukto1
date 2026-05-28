import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import { Products, Categories } from "@/lib/mock-db";

export const metadata = { title: "All Products" };

export default function AllProductsPage({ searchParams }: { searchParams: { q?: string; cat?: string; sort?: string } }) {
  const cats = Categories.list();
  let products = Products.list({ q: searchParams.q, categoryId: searchParams.cat, status: "active" });
  switch (searchParams.sort) {
    case "price_asc":  products = products.sort((a, b) => a.price - b.price); break;
    case "price_desc": products = products.sort((a, b) => b.price - a.price); break;
    case "newest":     products = products.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
  }

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 pt-10 pb-16">
        <h1 className="section-title mb-2">All Products</h1>
        <p className="text-ink-secondary text-sm mb-6">
          {searchParams.q ? `Results for "${searchParams.q}" — ` : ""}{products.length} item{products.length !== 1 && "s"}
        </p>

        <div className="grid lg:grid-cols-[260px_1fr] gap-6">
          {/* Sidebar filters */}
          <aside className="glass rounded-2xl p-5 h-fit sticky top-24">
            <div className="mb-5">
              <h3 className="text-sm font-semibold mb-3">Categories</h3>
              <ul className="space-y-2">
                <li><a href="/products" className={`text-sm ${!searchParams.cat ? "text-emerald-brand font-semibold" : "text-ink-secondary hover:text-ink-primary"}`}>All Categories</a></li>
                {cats.map(c => (
                  <li key={c.id}>
                    <a href={`/products?cat=${c.id}`} className={`text-sm ${searchParams.cat === c.id ? "text-emerald-brand font-semibold" : "text-ink-secondary hover:text-ink-primary"}`}>
                      <span className="mr-1.5">{c.icon}</span>{c.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-3">Sort by</h3>
              <ul className="space-y-2 text-sm">
                {[
                  { v: "",           l: "Newest first" },
                  { v: "price_asc",  l: "Price: Low → High" },
                  { v: "price_desc", l: "Price: High → Low" },
                ].map(o => {
                  const params = new URLSearchParams();
                  if (searchParams.q) params.set("q", searchParams.q);
                  if (searchParams.cat) params.set("cat", searchParams.cat);
                  if (o.v) params.set("sort", o.v);
                  return (
                    <li key={o.v}>
                      <a href={`/products?${params.toString()}`} className={`${(searchParams.sort || "") === o.v ? "text-emerald-brand font-semibold" : "text-ink-secondary hover:text-ink-primary"}`}>
                        {o.l}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          <div>
            <ProductGrid products={products} categories={cats} />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

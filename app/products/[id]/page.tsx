import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import AddToCartBar from "./AddToCartBar";
import RecentTracker from "@/components/products/RecentTracker";
import { Products, Categories } from "@/lib/mock-db";
import { formatPKR, discountPct } from "@/lib/utils";

export function generateMetadata({ params }: { params: { id: string } }) {
  const p = Products.get(params.id);
  if (!p) return { title: "Product" };
  return {
    title: p.title,
    description: p.description?.slice(0, 160) || `Buy ${p.title} on Nukta.Shop — free delivery nationwide.`,
    openGraph: {
      title: p.title,
      description: p.description?.slice(0, 160),
      type: "website",
    },
  };
}

export default function ProductDetail({ params }: { params: { id: string } }) {
  const product = Products.get(params.id);
  if (!product) notFound();
  const category = Categories.get(product.categoryId);
  const related = Products.list({ categoryId: product.categoryId }).filter(p => p.id !== product.id).slice(0, 4);
  const off = discountPct(product.price, product.originalPrice);
  const cats = Categories.list();

  // JSON-LD structured data for Google rich results
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images || [],
    sku: product.id,
    brand: { "@type": "Brand", name: "Nukta.Shop" },
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `https://nukta.shop/products/${product.id}`,
    },
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RecentTracker productId={product.id} title={product.title} price={product.price} emoji={product.emoji} />
      <section className="mx-auto max-w-[1240px] px-5 pt-8 pb-16">
        <div className="text-xs text-ink-muted mb-4">
          <a href="/" className="hover:text-emerald-brand">Home</a> / <a href="/products" className="hover:text-emerald-brand">Products</a>
          {category && <> / <a href={`/category/${category.slug}`} className="hover:text-emerald-brand">{category.name}</a></>}
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          <div className="aspect-square glass rounded-3xl grid place-items-center text-[140px] relative overflow-hidden">
            {off > 0 && <span className="absolute top-4 left-4 px-3 py-1.5 rounded-md bg-gold-brand text-[#3b2102] text-sm font-bold">-{off}%</span>}
            <span>{product.emoji || "📦"}</span>
          </div>

          <div>
            {category && <div className="text-xs uppercase tracking-wider text-emerald-brand font-semibold mb-2">{category.name}</div>}
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{product.title}</h1>
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-extrabold">{formatPKR(product.price)}</span>
              {product.originalPrice && <span className="text-lg text-ink-muted line-through">{formatPKR(product.originalPrice)}</span>}
              {off > 0 && <span className="px-2 py-0.5 rounded-md bg-gold-brand/20 text-gold-brand text-xs font-bold">SAVE {off}%</span>}
            </div>

            <div className="mb-5">
              {product.stock > 5 && <span className="inline-flex items-center gap-1.5 text-sm text-emerald-brand"><span className="h-2 w-2 rounded-full bg-emerald-brand" /> In stock — {product.stock} available</span>}
              {product.stock > 0 && product.stock <= 5 && <span className="inline-flex items-center gap-1.5 text-sm text-red-300"><span className="h-2 w-2 rounded-full bg-red-400" /> Only {product.stock} left!</span>}
              {product.stock === 0 && <span className="text-sm text-ink-muted">Out of stock</span>}
            </div>

            <p className="text-ink-secondary leading-7 mb-6">{product.description}</p>

            <AddToCartBar product={product} />

            <div className="mt-8 grid grid-cols-3 gap-3 text-xs text-ink-secondary">
              <div className="glass rounded-xl p-3 text-center">🚚<div className="mt-1 font-semibold text-ink-primary">Free Delivery</div>Nationwide</div>
              <div className="glass rounded-xl p-3 text-center">↩️<div className="mt-1 font-semibold text-ink-primary">7-Day Returns</div>No questions asked</div>
              <div className="glass rounded-xl p-3 text-center">🔒<div className="mt-1 font-semibold text-ink-primary">Secure Pay</div>Verified by admin</div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="section-title mb-5">Related Products</h2>
            <ProductGrid products={related} categories={cats} />
          </div>
        )}
      </section>
    </SiteShell>
  );
}

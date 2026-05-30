import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import AddToCartBar from "./AddToCartBar";
import RecentTracker from "@/components/products/RecentTracker";
import ProductGallery from "./ProductGallery";
import ReviewsBlock from "@/components/reviews/ReviewsBlock";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatPKR, discountPct } from "@/lib/utils";
import { Star } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const p = await prisma.product.findUnique({ where: { id: params.id } });
  if (!p) return { title: "Product" };
  return {
    title: p.title,
    description: p.description?.slice(0, 160) || `Buy ${p.title} on Nukta.Shop`,
    openGraph: { title: p.title, images: p.images?.[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductDetail({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id }, include: { category: true, brand: true },
  });
  if (!product) notFound();

  // Async: track view count
  prisma.product.update({ where: { id: product.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  const [related, cats, user] = await Promise.all([
    prisma.product.findMany({
      where: { categoryId: product.categoryId, status: "active", NOT: { id: product.id } },
      take: 4, include: { category: true },
    }),
    prisma.category.findMany({ where: { status: "active" }, orderBy: { sortOrder: "asc" } }),
    getCurrentUser(),
  ]);

  const off = discountPct(product.price, product.originalPrice ?? undefined);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product",
    name: product.title, description: product.description,
    image: product.images || [], sku: product.sku || product.id,
    brand: { "@type": "Brand", name: product.brand?.name || "Nukta.Shop" },
    aggregateRating: product.reviewCount > 0 ? {
      "@type": "AggregateRating",
      ratingValue: product.avgRating, reviewCount: product.reviewCount,
    } : undefined,
    offers: {
      "@type": "Offer", priceCurrency: "PKR", price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RecentTracker productId={product.id} title={product.title} price={product.price} emoji={product.emoji || undefined} />
      <section className="mx-auto max-w-[1240px] px-5 pt-8 pb-16">
        <div className="text-xs text-ink-muted mb-4">
          <a href="/" className="hover:text-emerald-brand">Home</a> / <a href="/products" className="hover:text-emerald-brand">Products</a>
          {product.category && <> / <a href={`/category/${product.category.slug}`} className="hover:text-emerald-brand">{product.category.name}</a></>}
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          <ProductGallery images={product.images} emoji={product.emoji || "📦"} discount={off} title={product.title} />

          <div>
            {product.category && <div className="text-xs uppercase tracking-wider text-emerald-brand font-semibold mb-2">{product.category.name}</div>}
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">{product.title}</h1>
            {product.reviewCount > 0 && (
              <div className="flex items-center gap-2 mb-3 text-sm">
                <div className="flex">
                  {[1,2,3,4,5].map(n => <Star key={n} size={14} fill={n <= product.avgRating ? "#F59E0B" : "none"} stroke={n <= product.avgRating ? "#F59E0B" : "currentColor"} />)}
                </div>
                <span className="text-ink-muted">{product.avgRating.toFixed(1)} · {product.reviewCount} review{product.reviewCount > 1 && "s"}</span>
              </div>
            )}
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-extrabold">{formatPKR(product.price)}</span>
              {product.originalPrice && <span className="text-lg text-ink-muted line-through">{formatPKR(product.originalPrice)}</span>}
              {off > 0 && <span className="px-2 py-0.5 rounded-md bg-gold-brand/20 text-gold-brand text-xs font-bold">SAVE {off}%</span>}
            </div>
            <div className="mb-5">
              {product.stock > 5 && <span className="inline-flex items-center gap-1.5 text-sm text-emerald-brand"><span className="h-2 w-2 rounded-full bg-emerald-brand" /> In stock — {product.stock} available</span>}
              {product.stock > 0 && product.stock <= 5 && <span className="inline-flex items-center gap-1.5 text-sm text-red-400"><span className="h-2 w-2 rounded-full bg-red-400" /> Only {product.stock} left!</span>}
              {product.stock === 0 && <span className="text-sm text-ink-muted">Out of stock</span>}
            </div>
            {product.totalSold > 0 && <div className="text-xs text-ink-muted mb-3">🔥 {product.totalSold} sold</div>}
            <p className="text-ink-secondary leading-7 mb-6">{product.description}</p>
            <AddToCartBar product={product as any} />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="section-title mb-5">Related Products</h2>
            <ProductGrid products={related as any} categories={cats as any} />
          </div>
        )}

        <ReviewsBlock productId={product.id} currentUserId={user?.id} />
      </section>
    </SiteShell>
  );
}

import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";

export default function ProductRow({
  title,
  subtitle,
  products,
  more,
}: {
  title: string;
  subtitle?: string;
  products: any[];
  more?: string;
}) {
  if (!products || products.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-8">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="text-sm text-ink-secondary mt-1">{subtitle}</p>}
        </div>
        {more && <Link href={more} className="text-sm font-semibold text-emerald-brand">See all →</Link>}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.slice(0, 8).map((p) => (
          <ProductCard key={p.id} product={p} category={p.category} />
        ))}
      </div>
    </section>
  );
}

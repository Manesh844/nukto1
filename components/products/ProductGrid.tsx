import ProductCard from "./ProductCard";
import type { Product, Category } from "@/lib/types";

export default function ProductGrid({ products, categories }: { products: Product[]; categories: Category[] }) {
  const catMap = new Map(categories.map(c => [c.id, c]));
  if (products.length === 0) {
    return <div className="text-center py-20 text-ink-secondary">No products found.</div>;
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map(p => <ProductCard key={p.id} product={p} category={catMap.get(p.categoryId)} />)}
    </div>
  );
}

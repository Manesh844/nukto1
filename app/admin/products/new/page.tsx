import Link from "next/link";
import prisma from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="p-6 md:p-8">
      <Link href="/admin/products" className="text-xs text-emerald-brand hover:underline">← Back to products</Link>
      <h1 className="text-2xl md:text-3xl font-bold mt-2 mb-6">Add Product</h1>
      {categories.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-sm">
          You need at least one category first. <Link href="/admin/categories" className="text-emerald-brand font-semibold">Create a category →</Link>
        </div>
      ) : (
        <ProductForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      )}
    </div>
  );
}

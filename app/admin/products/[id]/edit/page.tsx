import { notFound } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id: params.id } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="p-6 md:p-8">
      <Link href="/admin/products" className="text-xs text-emerald-brand hover:underline">← Back to products</Link>
      <h1 className="text-2xl md:text-3xl font-bold mt-2 mb-6">Edit: {product.title}</h1>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          id: product.id,
          title: product.title,
          description: product.description || "",
          price: product.price,
          originalPrice: product.originalPrice,
          stock: product.stock,
          emoji: product.emoji || "📦",
          images: product.images || [],
          categoryId: product.categoryId,
          status: product.status as any,
          isFeatured: product.isFeatured,
          targetGender: (product.targetGender as any) || "all",
          targetAgeMin: product.targetAgeMin || 13,
          targetAgeMax: product.targetAgeMax || 65,
          targetCities: product.targetCities,
          targetProvinces: product.targetProvinces,
        }}
      />
    </div>
  );
}

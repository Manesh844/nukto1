import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatPKR, formatDate } from "@/lib/utils";
import { Plus } from "lucide-react";
import ProductRowActions from "./ProductRowActions";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: true },
  });

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Products</h1>
          <p className="text-sm text-ink-secondary">{products.length} product{products.length !== 1 && "s"}</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary"><Plus size={16} /> Add Product</Link>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: "var(--bg-elev)" }} className="text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Targeting</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Added</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-ink-muted">No products yet. Click <Link href="/admin/products/new" className="text-emerald-brand font-semibold">+ Add Product</Link> to create one.</td></tr>
              ) : products.map((p) => (
                <tr key={p.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg grid place-items-center text-xl" style={{ background: "var(--bg-elev)" }}>{p.emoji || "📦"}</div>
                      <div>
                        <div className="font-semibold">{p.title}</div>
                        <div className="text-xs text-ink-muted font-mono">{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.category?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{formatPKR(p.price)}</div>
                    {p.originalPrice && <div className="text-xs text-ink-muted line-through">{formatPKR(p.originalPrice)}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={p.stock === 0 ? "text-red-400" : p.stock < 5 ? "text-gold-brand" : ""}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{p.targetGender || "All"}</div>
                    {p.targetAgeMin && p.targetAgeMax && <div className="text-ink-muted">{p.targetAgeMin}-{p.targetAgeMax}y</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-xs ${p.status === "active" ? "text-emerald-brand" : "text-ink-secondary"}`} style={{ background: p.status === "active" ? "var(--emerald-bg)" : "var(--bg-elev)" }}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(p.createdAt.toISOString())}</td>
                  <td className="px-4 py-3"><ProductRowActions id={p.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

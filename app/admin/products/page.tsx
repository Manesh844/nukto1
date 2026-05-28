import Link from "next/link";
import { Products, Categories } from "@/lib/mock-db";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminProducts() {
  const products = Products.list();
  const cats = new Map(Categories.list().map(c => [c.id, c]));

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Products</h1>
          <p className="text-sm text-ink-secondary">{products.length} product{products.length !== 1 && "s"}</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">+ Add Product</Link>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Added</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 grid place-items-center text-xl">{p.emoji || "📦"}</div>
                      <div>
                        <div className="font-semibold">{p.title}</div>
                        <div className="text-xs text-ink-muted font-mono">{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{cats.get(p.categoryId)?.name || "—"}</td>
                  <td className="px-4 py-3 font-semibold">{formatPKR(p.price)}</td>
                  <td className="px-4 py-3">
                    <span className={p.stock === 0 ? "text-red-400" : p.stock < 5 ? "text-gold-brand" : ""}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-md text-xs ${p.status === "active" ? "bg-emerald-brand/15 text-emerald-brand" : "bg-white/10 text-ink-secondary"}`}>{p.status}</span></td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-ink-muted mt-4">Add/edit/delete UI is wired to the API. Full CRUD form will be enabled once the database is connected — for now you can use the API endpoints directly:</p>
      <pre className="mt-2 text-xs text-ink-secondary bg-black/30 rounded-lg p-3 overflow-auto">{`POST /api/products  body: { title, price, stock, categoryId, emoji?, description?, status? }
PUT  /api/products/:id
DELETE /api/products/:id`}</pre>
    </div>
  );
}

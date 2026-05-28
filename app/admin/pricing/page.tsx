import { Products, Categories } from "@/lib/mock-db";
import { formatPKR, discountPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminPricing() {
  const products = Products.list();
  const cats = new Map(Categories.list().map(c => [c.id, c]));

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Pricing</h1>
      <p className="text-sm text-ink-secondary mb-6">Auto-synced with products. Edit price, discount, and coin price per item.</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Current Price</th>
                <th className="px-4 py-3">Original</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Coin Price</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><div className="font-semibold">{p.title}</div><div className="text-xs text-ink-muted font-mono">{p.id}</div></td>
                  <td className="px-4 py-3">{cats.get(p.categoryId)?.name || "—"}</td>
                  <td className="px-4 py-3 font-bold text-emerald-brand">{formatPKR(p.price)}</td>
                  <td className="px-4 py-3 text-ink-muted">{p.originalPrice ? formatPKR(p.originalPrice) : "—"}</td>
                  <td className="px-4 py-3">{p.originalPrice ? <span className="px-2 py-0.5 rounded-md bg-gold-brand/15 text-gold-brand text-xs font-bold">-{discountPct(p.price, p.originalPrice)}%</span> : "—"}</td>
                  <td className="px-4 py-3">{(p.nuktaCoinPrice ?? p.price).toFixed(0)} 🪙</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-md text-xs ${p.status === "active" ? "bg-emerald-brand/15 text-emerald-brand" : "bg-white/10 text-ink-secondary"}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-ink-muted mt-4">Update via <code>PUT /api/products/:id</code> with <code>{`{ price, originalPrice, nuktaCoinPrice }`}</code>.</p>
    </div>
  );
}

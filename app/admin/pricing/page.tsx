import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatPKR, discountPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPricing() {
  const products = await prisma.product.findMany({
    orderBy: { title: "asc" },
    include: { category: true },
  });

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Pricing</h1>
      <p className="text-sm text-ink-secondary mb-6">Auto-synced with products. Click <Link href="/admin/products" className="text-emerald-brand">Products</Link> to edit any item's price.</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: "var(--bg-elev)" }} className="text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Current Price</th>
                <th className="px-4 py-3">Original</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Coin Price</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                  <td className="px-4 py-3"><div className="font-semibold">{p.title}</div></td>
                  <td className="px-4 py-3">{p.category?.name || "—"}</td>
                  <td className="px-4 py-3 font-bold text-emerald-brand">{formatPKR(p.price)}</td>
                  <td className="px-4 py-3 text-ink-muted">{p.originalPrice ? formatPKR(p.originalPrice) : "—"}</td>
                  <td className="px-4 py-3">{p.originalPrice ? <span className="px-2 py-0.5 rounded-md text-gold-brand text-xs font-bold" style={{ background: "var(--gold-bg)" }}>-{discountPct(p.price, p.originalPrice)}%</span> : "—"}</td>
                  <td className="px-4 py-3">{(p.nuktaCoinPrice ?? p.price).toFixed(0)} 🪙</td>
                  <td className="px-4 py-3"><Link href={`/admin/products/${p.id}/edit`} className="text-emerald-brand text-xs hover:underline">Edit →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

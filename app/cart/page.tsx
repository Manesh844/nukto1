"use client";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import SiteShell from "@/components/layout/SiteShell";
import { useCart } from "@/stores/cartStore";
import { formatPKR } from "@/lib/utils";

export default function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = useCart((s) => s.items.reduce((sum, i) => sum + i.price * i.quantity, 0));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <SiteShell><div className="mx-auto max-w-[1240px] px-5 py-10" /></SiteShell>;

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 pt-10 pb-16">
        <h1 className="section-title mb-6">Your Cart</h1>

        {items.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center">
            <div className="mx-auto h-20 w-20 grid place-items-center rounded-full bg-white/[0.04] mb-4">
              <ShoppingBag size={32} className="text-ink-muted" />
            </div>
            <h2 className="text-xl font-semibold mb-1">Your cart is empty</h2>
            <p className="text-ink-secondary mb-5">Looks like you haven't added anything yet.</p>
            <Link href="/products" className="btn-primary">Continue Shopping</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-6">
            <div className="space-y-3">
              {items.map((it) => (
                <div key={it.productId} className="glass rounded-2xl p-4 flex gap-4 items-center">
                  <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 grid place-items-center text-4xl flex-shrink-0">{it.emoji || "📦"}</div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${it.productId}`} className="font-semibold hover:text-emerald-brand line-clamp-1">{it.title}</Link>
                    <div className="text-sm text-ink-secondary">{formatPKR(it.price)} each</div>
                  </div>
                  <div className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.04]">
                    <button onClick={() => setQty(it.productId, it.quantity - 1)} className="h-9 w-9 grid place-items-center hover:bg-white/5"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm font-semibold">{it.quantity}</span>
                    <button onClick={() => setQty(it.productId, it.quantity + 1)} className="h-9 w-9 grid place-items-center hover:bg-white/5"><Plus size={14} /></button>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatPKR(it.price * it.quantity)}</div>
                    <button onClick={() => remove(it.productId)} className="text-xs text-red-400 hover:underline mt-1 inline-flex items-center gap-1"><Trash2 size={12} /> Remove</button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="glass rounded-2xl p-5 h-fit sticky top-24">
              <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-ink-secondary">Subtotal</span><span className="font-semibold">{formatPKR(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-ink-secondary">Delivery</span><span className="font-semibold text-emerald-brand">FREE 🎉</span></div>
                <div className="border-t border-white/10 pt-3 flex justify-between text-base"><span className="font-semibold">Total</span><span className="font-extrabold text-emerald-brand">{formatPKR(subtotal)}</span></div>
              </div>
              <Link href="/checkout" className="btn-primary w-full mt-5">Proceed to Checkout →</Link>
              <p className="text-xs text-ink-muted mt-3 text-center">🚚 FREE delivery on all orders — no minimum.</p>
            </aside>
          </div>
        )}
      </section>
    </SiteShell>
  );
}

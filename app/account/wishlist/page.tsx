"use client";

export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import { useWishlist } from "@/stores/wishlistStore";
import { useCart } from "@/stores/cartStore";
import { useUI } from "@/stores/uiStore";
import { formatPKR } from "@/lib/utils";

export default function WishlistPage() {
  const items = useWishlist((s) => s.items);
  const remove = useWishlist((s) => s.remove);
  const clear = useWishlist((s) => s.clear);
  const addToCart = useCart((s) => s.add);
  const showPopup = useUI((s) => s.showPopup);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  function moveToCart(it: typeof items[number]) {
    addToCart({ productId: it.productId, title: it.title, price: it.price, emoji: it.emoji });
    remove(it.productId);
    toast.success(`✅ Moved ${it.title} to cart`);
    showPopup();
  }

  if (!mounted) return <SiteShell><div className="mx-auto max-w-[1240px] px-5 py-10" /></SiteShell>;

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="section-title">Your Wishlist</h1>
            <p className="text-sm text-ink-secondary mt-1">{items.length} saved item{items.length !== 1 && "s"}</p>
          </div>
          {items.length > 0 && (
            <button onClick={() => { clear(); toast.success("Wishlist cleared"); }} className="text-sm text-red-400 hover:underline">Clear all</button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center">
            <div className="mx-auto h-20 w-20 grid place-items-center rounded-full bg-white/[0.04] mb-4">
              <Heart size={32} className="text-ink-muted" />
            </div>
            <h2 className="text-xl font-semibold mb-1">No saved items yet</h2>
            <p className="text-ink-secondary mb-5">Tap the heart on any product to save it for later.</p>
            <Link href="/products" className="btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((it) => (
              <div key={it.productId} className="glass rounded-2xl overflow-hidden group">
                <Link href={`/products/${it.productId}`} className="block aspect-square bg-gradient-to-br from-gray-800 to-gray-900 grid place-items-center text-6xl">
                  {it.emoji || "📦"}
                </Link>
                <div className="p-3.5">
                  <Link href={`/products/${it.productId}`} className="block font-semibold text-sm leading-snug hover:text-emerald-brand line-clamp-2 min-h-[40px]">{it.title}</Link>
                  <div className="flex items-baseline gap-2 mt-1.5 mb-3">
                    <span className="font-bold">{formatPKR(it.price)}</span>
                    {it.originalPrice && <span className="text-xs text-ink-muted line-through">{formatPKR(it.originalPrice)}</span>}
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => moveToCart(it)} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-brand text-[#06281b] text-xs font-semibold py-2 hover:bg-emerald-400">
                      <ShoppingCart size={12} /> Move to Cart
                    </button>
                    <button onClick={() => { remove(it.productId); toast.success("Removed"); }} className="grid h-8 w-8 place-items-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}

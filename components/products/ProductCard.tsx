"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Plus, Flame } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/stores/cartStore";
import { useUI } from "@/stores/uiStore";
import { useWishlist } from "@/stores/wishlistStore";
import { formatPKR, discountPct } from "@/lib/utils";

interface ProductLike {
  id: string;
  title: string;
  price: number;
  originalPrice?: number | null;
  emoji?: string | null;
  images?: string[];
  stock: number;
  totalSold?: number;
  discountPercent?: number;
}

export default function ProductCard({ product, category }: { product: ProductLike; category?: { name: string } }) {
  const add = useCart((s) => s.add);
  const showPopup = useUI((s) => s.showPopup);
  const toggleWish = useWishlist((s) => s.toggle);
  const wishedRaw = useWishlist((s) => s.items.some((i) => i.productId === product.id));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wished = mounted && wishedRaw;

  const off = product.discountPercent ?? discountPct(product.price, product.originalPrice ?? undefined);
  const primaryImg = product.images && product.images.length > 0 ? product.images[0] : null;

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    add({
      productId: product.id,
      title: product.title,
      price: product.price,
      emoji: product.emoji ?? undefined,
      image: primaryImg ?? undefined,
    });
    toast.success(`✅ ${product.title} added to cart`);
    showPopup();
  }

  function handleWish(e: React.MouseEvent) {
    e.preventDefault();
    const added = toggleWish({
      productId: product.id,
      title: product.title,
      price: product.price,
      originalPrice: product.originalPrice ?? undefined,
      emoji: product.emoji ?? undefined,
    });
    toast.success(added ? "❤️ Saved to wishlist" : "Removed from wishlist");
  }

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 220, damping: 18 }}>
      <Link href={`/products/${product.id}`} className="block group rounded-2xl glass overflow-hidden hover:border-emerald-brand/40 transition-all">
        <div className="aspect-square relative overflow-hidden" style={{ background: "var(--bg-elev)" }}>
          {primaryImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={primaryImg} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full grid place-items-center text-6xl">{product.emoji || "📦"}</div>
          )}

          {/* Badges */}
          {off > 0 && (
            <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-md bg-gold-brand text-white text-[11px] font-bold shadow">
              -{off}% OFF
            </span>
          )}
          {(product.totalSold ?? 0) > 10 && (
            <span className="absolute top-2.5 right-12 px-2 py-1 rounded-md bg-orange-500 text-white text-[11px] font-bold flex items-center gap-1 shadow">
              <Flame size={10} fill="currentColor" /> Best Seller
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="absolute bottom-2.5 left-2.5 px-2 py-1 rounded-md bg-red-500/95 text-white text-[11px] font-semibold">
              Only {product.stock} left
            </span>
          )}

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/55 grid place-items-center">
              <span className="px-3 py-1.5 rounded-md bg-red-600 text-white text-xs font-bold">Out of Stock</span>
            </div>
          )}

          {/* Wishlist */}
          <button
            onClick={handleWish}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute top-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-full bg-black/55 backdrop-blur-sm transition ${wished ? "text-red-400" : "text-white hover:text-red-400"}`}
          >
            <Heart size={15} fill={wished ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="p-3.5">
          {category && <div className="text-[11px] uppercase tracking-wider text-emerald-brand font-semibold mb-1">{category.name}</div>}
          <div className="font-semibold text-[15px] leading-snug mb-2 line-clamp-2 min-h-[40px]">{product.title}</div>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-[17px]">{formatPKR(product.price)}</span>
              {product.originalPrice && <span className="text-xs text-ink-muted line-through">{formatPKR(product.originalPrice)}</span>}
            </div>
            <button
              onClick={handleAdd}
              disabled={product.stock === 0}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-emerald-brand hover:bg-emerald-brand hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "var(--emerald-bg)", border: "1px solid var(--emerald)" }}
            >
              <Plus size={13} /> Add
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

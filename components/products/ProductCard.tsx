"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/stores/cartStore";
import { useUI } from "@/stores/uiStore";
import { useWishlist } from "@/stores/wishlistStore";
import { formatPKR, discountPct } from "@/lib/utils";
import type { Product, Category } from "@/lib/types";

export default function ProductCard({ product, category }: { product: Product; category?: Category }) {
  const add = useCart((s) => s.add);
  const showPopup = useUI((s) => s.showPopup);
  const toggleWish = useWishlist((s) => s.toggle);
  const wishedRaw = useWishlist((s) => s.items.some((i) => i.productId === product.id));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wished = mounted && wishedRaw;

  const off = discountPct(product.price, product.originalPrice);

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    add({
      productId: product.id,
      title: product.title,
      price: product.price,
      emoji: product.emoji,
      image: product.images?.[0],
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
      originalPrice: product.originalPrice,
      emoji: product.emoji,
    });
    toast.success(added ? "❤️ Saved to wishlist" : "Removed from wishlist");
  }

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 220, damping: 18 }}>
      <Link href={`/products/${product.id}`} className="block group rounded-2xl glass overflow-hidden hover:border-emerald-brand/40 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] transition-all">
        <div className="aspect-square bg-gradient-to-br from-gray-800 to-gray-900 grid place-items-center text-6xl relative">
          {off > 0 && <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-md bg-gold-brand text-[#3b2102] text-[11px] font-bold">-{off}%</span>}
          {product.stock <= 5 && product.stock > 0 && <span className="absolute bottom-2.5 left-2.5 px-2 py-1 rounded-md bg-red-500/20 border border-red-500/40 text-red-300 text-[11px] font-semibold">Only {product.stock} left!</span>}
          {product.stock === 0 && <span className="absolute bottom-2.5 left-2.5 px-2 py-1 rounded-md bg-gray-700 text-gray-200 text-[11px] font-semibold">Out of stock</span>}
          <button
            onClick={handleWish}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute top-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-full bg-black/50 backdrop-blur-sm transition ${wished ? "text-red-400" : "text-white hover:text-red-400"}`}
          >
            <Heart size={15} fill={wished ? "currentColor" : "none"} />
          </button>
          <span>{product.emoji || "📦"}</span>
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
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-brand/30 bg-emerald-brand/10 px-3 py-1.5 text-xs font-semibold text-emerald-brand hover:bg-emerald-brand hover:text-[#06281b] transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus size={13} /> Add
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

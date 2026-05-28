"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/stores/cartStore";
import { useUI } from "@/stores/uiStore";
import type { Product } from "@/lib/types";

export default function AddToCartBar({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const showPopup = useUI((s) => s.showPopup);
  const router = useRouter();
  const disabled = product.stock === 0;

  function handleAdd() {
    add({ productId: product.id, title: product.title, price: product.price, emoji: product.emoji, image: product.images?.[0] }, qty);
    toast.success(`✅ ${product.title} added to cart`);
    showPopup();
  }

  function buyNow() {
    handleAdd();
    router.push("/checkout");
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch">
      <div className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.04]">
        <button onClick={() => setQty(q => Math.max(1, q - 1))} className="h-11 w-11 grid place-items-center hover:bg-white/5"><Minus size={15} /></button>
        <span className="w-10 text-center font-semibold">{qty}</span>
        <button onClick={() => setQty(q => Math.min(product.stock || 99, q + 1))} className="h-11 w-11 grid place-items-center hover:bg-white/5"><Plus size={15} /></button>
      </div>
      <button onClick={handleAdd} disabled={disabled} className="btn-primary flex-1 sm:flex-none sm:px-6 disabled:opacity-40 disabled:cursor-not-allowed">
        <ShoppingCart size={16} /> Add to Cart
      </button>
      <button onClick={buyNow} disabled={disabled} className="btn-gold flex-1 sm:flex-none sm:px-6 disabled:opacity-40 disabled:cursor-not-allowed">
        <Zap size={16} /> Buy Now
      </button>
    </div>
  );
}

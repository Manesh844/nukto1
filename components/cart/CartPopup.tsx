"use client";
import Link from "next/link";
import { useCart } from "@/stores/cartStore";
import { useUI } from "@/stores/uiStore";
import { ShoppingCart, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function CartPopup() {
  const visible = useUI((s) => s.popupVisible);
  const hide = useUI((s) => s.hidePopup);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));

  return (
    <AnimatePresence>
      {visible && count > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          className="fixed bottom-6 right-24 z-[98] flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111827]/95 backdrop-blur-md px-4 py-3 shadow-[0_20px_40px_rgba(0,0,0,0.4)]"
        >
          <ShoppingCart size={16} className="text-emerald-brand" />
          <span className="text-sm">{count} item{count > 1 ? "s" : ""} in cart</span>
          <Link href="/cart" className="text-sm font-semibold text-emerald-brand hover:underline">View Cart →</Link>
          <button onClick={hide} className="text-ink-muted hover:text-ink-primary"><X size={14} /></button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

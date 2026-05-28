"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, X } from "lucide-react";
import { useRecent } from "@/stores/recentStore";
import { formatPKR } from "@/lib/utils";

export default function RecentlyViewed() {
  const items = useRecent((s) => s.items);
  const clear = useRecent((s) => s.clear);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || items.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1240px] px-5 py-10">
      <div className="flex items-center justify-between mb-5">
        <h2 className="section-title flex items-center gap-2"><Clock size={22} className="text-emerald-brand" /> Recently Viewed</h2>
        <button onClick={clear} className="text-xs text-ink-muted hover:text-red-400 inline-flex items-center gap-1"><X size={12} /> Clear</button>
      </div>
      <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
        {items.slice(0, 6).map((it) => (
          <Link key={it.productId} href={`/products/${it.productId}`} className="glass rounded-xl p-3 hover:-translate-y-1 hover:border-emerald-brand/40 transition">
            <div className="aspect-square bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg grid place-items-center text-3xl mb-2">{it.emoji || "📦"}</div>
            <div className="text-xs font-semibold line-clamp-2 min-h-[32px]">{it.title}</div>
            <div className="text-xs text-emerald-brand font-bold mt-1">{formatPKR(it.price)}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}

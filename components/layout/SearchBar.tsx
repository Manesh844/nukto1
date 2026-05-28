"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Loader2 } from "lucide-react";
import { formatPKR } from "@/lib/utils";

interface Suggestion {
  products: { id: string; title: string; price: number; emoji?: string }[];
  categories: { id: string; name: string; slug: string; icon?: string }[];
}

export default function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Suggestion>({ products: [], categories: [] });
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setData({ products: [], categories: [] });
      return;
    }
    setLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d) => setData(d))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) {
      router.push(`/products?q=${encodeURIComponent(q.trim())}`);
      setOpen(false);
    }
  }

  const hasResults = data.products.length + data.categories.length > 0;

  return (
    <div ref={wrapRef} className="flex-1 max-w-[420px] mx-auto relative hidden sm:block">
      <form onSubmit={onSubmit}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted z-10" size={16} />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search products, brands, categories..."
          className="w-full rounded-full pl-9 pr-9 py-2 text-sm bg-white/[0.04] border border-white/[0.08] outline-none focus:border-emerald-brand focus:ring-2 focus:ring-emerald-brand/20"
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted animate-spin" size={14} />}
      </form>

      {open && q.trim().length >= 2 && (
        <div className="absolute top-full mt-2 w-full rounded-2xl border border-white/10 bg-[#111827]/98 backdrop-blur-xl shadow-2xl overflow-hidden z-50 max-h-[420px] overflow-y-auto">
          {!hasResults && !loading && (
            <div className="px-4 py-6 text-center text-sm text-ink-muted">No results for "{q}"</div>
          )}

          {data.categories.length > 0 && (
            <div className="p-2">
              <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-ink-muted font-semibold">Categories</div>
              {data.categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-sm"
                >
                  <span className="text-xl">{c.icon || "📁"}</span>
                  <span>{c.name}</span>
                </Link>
              ))}
            </div>
          )}

          {data.products.length > 0 && (
            <div className="p-2 border-t border-white/5">
              <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-ink-muted font-semibold">Products</div>
              {data.products.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5"
                >
                  <span className="h-9 w-9 grid place-items-center rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 text-lg">{p.emoji || "📦"}</span>
                  <span className="flex-1 text-sm truncate">{p.title}</span>
                  <span className="text-sm font-semibold text-emerald-brand">{formatPKR(p.price)}</span>
                </Link>
              ))}
              <button
                onClick={(e) => { e.preventDefault(); router.push(`/products?q=${encodeURIComponent(q)}`); setOpen(false); }}
                className="w-full mt-2 px-3 py-2 rounded-lg bg-emerald-brand/10 text-emerald-brand text-sm font-semibold hover:bg-emerald-brand hover:text-[#06281b] transition"
              >
                See all results for "{q}" →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

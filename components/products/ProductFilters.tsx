"use client";
import { useRouter, useSearchParams } from "next/navigation";

interface Props {
  categories: { id: string; name: string; icon?: string | null }[];
  brands: { id: string; name: string }[];
}

export default function ProductFilters({ categories, brands }: Props) {
  const router = useRouter();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value); else p.delete(key);
    p.delete("page");
    router.push(`/products?${p.toString()}`);
  }

  const current = {
    cat: params.get("cat") || "",
    brand: params.get("brand") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    minRating: params.get("minRating") || "",
    inStock: params.get("inStock") === "1",
    sort: params.get("sort") || "",
  };

  return (
    <aside className="glass rounded-2xl p-5 h-fit lg:sticky lg:top-24">
      <div className="mb-5">
        <h3 className="text-sm font-semibold mb-3">Categories</h3>
        <ul className="space-y-2">
          <li><button onClick={() => update("cat", "")} className={`text-sm ${!current.cat ? "text-emerald-brand font-semibold" : "text-ink-secondary hover:text-ink-primary"}`}>All</button></li>
          {categories.map(c => (
            <li key={c.id}>
              <button onClick={() => update("cat", c.id)} className={`text-sm ${current.cat === c.id ? "text-emerald-brand font-semibold" : "text-ink-secondary hover:text-ink-primary"}`}>
                <span className="mr-1.5">{c.icon}</span>{c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {brands.length > 0 && (
        <div className="mb-5">
          <h3 className="text-sm font-semibold mb-3">Brand</h3>
          <ul className="space-y-2">
            <li><button onClick={() => update("brand", "")} className={`text-sm ${!current.brand ? "text-emerald-brand font-semibold" : "text-ink-secondary"}`}>All</button></li>
            {brands.map(b => (
              <li key={b.id}>
                <button onClick={() => update("brand", b.id)} className={`text-sm ${current.brand === b.id ? "text-emerald-brand font-semibold" : "text-ink-secondary"}`}>{b.name}</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-5">
        <h3 className="text-sm font-semibold mb-3">Price (PKR)</h3>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" defaultValue={current.minPrice} onBlur={(e) => update("minPrice", e.target.value)} className="input text-xs" />
          <input type="number" placeholder="Max" defaultValue={current.maxPrice} onBlur={(e) => update("maxPrice", e.target.value)} className="input text-xs" />
        </div>
      </div>

      <div className="mb-5">
        <h3 className="text-sm font-semibold mb-3">Rating</h3>
        <ul className="space-y-2 text-sm">
          {["", "4", "3", "2"].map(r => (
            <li key={r}><button onClick={() => update("minRating", r)} className={`${(current.minRating || "") === r ? "text-emerald-brand font-semibold" : "text-ink-secondary"}`}>{r ? `${r}★ & up` : "Any rating"}</button></li>
          ))}
        </ul>
      </div>

      <label className="flex items-center gap-2 text-sm mb-5">
        <input type="checkbox" checked={current.inStock} onChange={(e) => update("inStock", e.target.checked ? "1" : "")} />
        In Stock only
      </label>

      <div>
        <h3 className="text-sm font-semibold mb-3">Sort by</h3>
        <ul className="space-y-2 text-sm">
          {[
            { v: "",            l: "Newest" },
            { v: "price_asc",   l: "Price: Low → High" },
            { v: "price_desc",  l: "Price: High → Low" },
            { v: "popular",     l: "Best Selling" },
            { v: "rating",      l: "Highest Rated" },
            { v: "discount",    l: "Biggest Discount" },
          ].map(o => (
            <li key={o.v}>
              <button onClick={() => update("sort", o.v)} className={`${(current.sort || "") === o.v ? "text-emerald-brand font-semibold" : "text-ink-secondary"}`}>{o.l}</button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

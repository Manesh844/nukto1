import { Categories, Products } from "@/lib/mock-db";

export const dynamic = "force-dynamic";

export default function AdminCategories() {
  const cats = Categories.list();

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Categories</h1>
          <p className="text-sm text-ink-secondary">{cats.length} categor{cats.length === 1 ? "y" : "ies"}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cats.map(c => {
          const count = Products.list({ categoryId: c.id }).length;
          return (
            <div key={c.id} className="glass rounded-2xl p-5">
              <div className="text-4xl mb-2">{c.icon}</div>
              <div className="font-semibold">{c.name}</div>
              <div className="text-xs text-ink-muted mb-2">/{c.slug}</div>
              <div className="text-xs text-ink-secondary">{count} product{count !== 1 && "s"}</div>
              <span className={`mt-3 inline-block px-2 py-0.5 rounded-md text-xs ${c.status === "active" ? "bg-emerald-brand/15 text-emerald-brand" : "bg-white/10 text-ink-secondary"}`}>{c.status}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

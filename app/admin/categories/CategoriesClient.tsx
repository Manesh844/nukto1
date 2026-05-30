"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, X } from "lucide-react";

interface Cat {
  id: string;
  name: string;
  slug: string;
  icon: string;
  status: string;
  sortOrder: number;
  productCount: number;
}

const ICONS = ["📱","💻","🎧","👗","💄","🏠","🎮","⌚","👟","🧥","🔊","☕","🕶️","📷","🎒","🍳","💍","📚","📦"];

export default function CategoriesClient({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const [modal, setModal] = useState<{ mode: "add" | "edit"; cat?: Cat } | null>(null);

  async function del(id: string, name: string, productCount: number) {
    if (productCount > 0) return toast.error(`Category has ${productCount} products. Delete or move them first.`);
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      const r = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("Category deleted");
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
  }

  return (
    <>
      <button onClick={() => setModal({ mode: "add" })} className="btn-primary mb-5">
        <Plus size={16} /> Add Category
      </button>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {categories.map((c) => (
          <div key={c.id} className="glass rounded-2xl p-5 relative group">
            <div className="text-4xl mb-2">{c.icon}</div>
            <div className="font-semibold">{c.name}</div>
            <div className="text-xs text-ink-muted mb-2">/{c.slug}</div>
            <div className="text-xs text-ink-secondary">{c.productCount} product{c.productCount !== 1 && "s"}</div>
            <div className="mt-3 flex gap-1">
              <button onClick={() => setModal({ mode: "edit", cat: c })} className="grid h-7 w-7 place-items-center rounded-md hover:text-emerald-brand" style={{ background: "var(--bg-elev)" }}>
                <Edit2 size={12} />
              </button>
              <button onClick={() => del(c.id, c.name, c.productCount)} className="grid h-7 w-7 place-items-center rounded-md text-red-400 hover:bg-red-500/10" style={{ background: "var(--bg-elev)" }}>
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <CategoryModal
          initial={modal.cat}
          icons={ICONS}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); router.refresh(); }}
        />
      )}
    </>
  );
}

function CategoryModal({ initial, icons, onClose, onSaved }: {
  initial?: Cat;
  icons: string[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    icon: initial?.icon || "📦",
    sortOrder: initial?.sortOrder || 0,
    status: initial?.status || "active",
  });
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = initial ? `/api/categories/${initial.id}` : "/api/categories";
      const r = await fetch(url, {
        method: initial ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success(initial ? "Updated" : "Created");
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4">
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl p-6 relative" style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
        <button type="button" onClick={onClose} className="absolute top-3 right-3 text-ink-muted"><X size={18} /></button>
        <h3 className="text-lg font-bold mb-4">{initial ? "Edit Category" : "Add Category"}</h3>
        <div className="space-y-3">
          <div><label className="label">Name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div>
            <label className="label">Icon</label>
            <div className="flex flex-wrap gap-1.5">
              {icons.map((i) => (
                <button type="button" key={i} onClick={() => setForm({ ...form, icon: i })} className={`h-9 w-9 grid place-items-center rounded-lg text-lg ${form.icon === i ? "ring-2 ring-emerald-brand" : ""}`} style={{ background: "var(--bg-page)" }}>{i}</button>
              ))}
            </div>
          </div>
          <div><label className="label">Sort Order</label><input className="input" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} /></div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </div>
        <button disabled={saving} className="btn-primary w-full mt-5">{saving ? "Saving..." : (initial ? "Update" : "Create")}</button>
      </form>
    </div>
  );
}

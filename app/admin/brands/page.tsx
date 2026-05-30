"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, Trash2 } from "lucide-react";
import ImageUploader from "@/components/common/ImageUploader";

export default function AdminBrandsPage() {
  const router = useRouter();
  const [brands, setBrands] = useState<any[]>([]);
  const [modal, setModal] = useState<{ editing?: any } | null>(null);

  async function load() {
    const r = await fetch("/api/admin/brands");
    const d = await r.json();
    setBrands(d.brands || []);
  }
  useEffect(() => { load(); }, []);

  async function del(id: string) {
    if (!confirm("Delete this brand?")) return;
    const r = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
    const d = await r.json();
    if (!r.ok) return toast.error(d.error);
    toast.success("Deleted");
    load();
  }

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Brands</h1>
      <p className="text-sm text-ink-secondary mb-6">{brands.length} brand{brands.length !== 1 && "s"}</p>
      <button onClick={() => setModal({})} className="btn-primary mb-5"><Plus size={16} /> Add Brand</button>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {brands.map((b) => (
          <div key={b.id} className="glass rounded-2xl p-5 relative">
            {b.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={b.logoUrl} alt={b.name} className="h-14 mx-auto mb-2 object-contain" />
            ) : (
              <div className="h-14 grid place-items-center text-3xl">🏷️</div>
            )}
            <div className="font-semibold text-center">{b.name}</div>
            <div className="text-xs text-ink-muted text-center">{b._count.products} product{b._count.products !== 1 && "s"}</div>
            <div className="mt-3 flex gap-1 justify-center">
              <button onClick={() => setModal({ editing: b })} className="px-2 py-1 rounded text-xs" style={{ background: "var(--bg-elev)" }}>Edit</button>
              <button onClick={() => del(b.id)} className="grid h-6 w-6 place-items-center rounded text-red-400" style={{ background: "var(--bg-elev)" }}><Trash2 size={11} /></button>
            </div>
          </div>
        ))}
      </div>

      {modal && <BrandModal editing={modal.editing} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />}
    </div>
  );
}

function BrandModal({ editing, onClose, onSaved }: { editing?: any; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: editing?.name || "",
    description: editing?.description || "",
    logoUrl: editing?.logoUrl || "",
    isActive: editing?.isActive ?? true,
  });
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/brands/${editing.id}` : "/api/admin/brands";
      const r = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error("Failed");
      toast.success(editing ? "Updated" : "Created");
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur p-4">
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl p-6 relative max-h-[90vh] overflow-y-auto" style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
        <button type="button" onClick={onClose} className="absolute top-3 right-3 text-ink-muted"><X size={18} /></button>
        <h3 className="text-lg font-bold mb-4">{editing ? "Edit Brand" : "Add Brand"}</h3>
        <div className="space-y-3">
          <div><label className="label">Name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="label">Description</label><textarea className="input min-h-[60px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div>
            <label className="label">Logo</label>
            <ImageUploader images={form.logoUrl ? [form.logoUrl] : []} onImagesChange={(urls) => setForm({ ...form, logoUrl: urls[0] || "" })} maxImages={1} folder="brands" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
          </label>
        </div>
        <button disabled={saving} className="btn-primary w-full mt-5">{saving ? "Saving..." : (editing ? "Update" : "Create")}</button>
      </form>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PK_CITIES, PK_PROVINCES } from "@/lib/constants";
import ImageUploader from "@/components/common/ImageUploader";

interface ProductInput {
  id?: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  stock: number;
  emoji: string;
  images: string[];
  categoryId: string;
  status: "active" | "draft";
  isFeatured: boolean;
  targetGender: "all" | "male" | "female";
  targetAgeMin: number;
  targetAgeMax: number;
  targetCities: string[];
  targetProvinces: string[];
}

const EMOJIS = ["📱","💻","🎧","👗","💄","🏠","🎮","⌚","👟","🧥","🔊","☕","🕶️","📷","🎒","🍳","💍","📚","🪥","🎁","📦"];

export default function ProductForm({
  initial,
  categories,
}: {
  initial?: Partial<ProductInput>;
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>({
    title: initial?.title || "",
    description: initial?.description || "",
    price: initial?.price || 0,
    originalPrice: initial?.originalPrice ?? null,
    stock: initial?.stock || 0,
    emoji: initial?.emoji || "📦",
    images: initial?.images || [],
    categoryId: initial?.categoryId || categories[0]?.id || "",
    status: (initial?.status as any) || "active",
    isFeatured: initial?.isFeatured || false,
    targetGender: (initial?.targetGender as any) || "all",
    targetAgeMin: initial?.targetAgeMin || 13,
    targetAgeMax: initial?.targetAgeMax || 65,
    targetCities: initial?.targetCities || [],
    targetProvinces: initial?.targetProvinces || [],
  });
  const [saving, setSaving] = useState(false);

  function up<K extends keyof ProductInput>(k: K, v: ProductInput[K]) { setForm((f) => ({ ...f, [k]: v })); }

  function toggleArrayValue(key: "targetCities" | "targetProvinces", val: string) {
    const arr = form[key];
    up(key, arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.categoryId) return toast.error("Title and category required");
    if (form.price <= 0) return toast.error("Price must be greater than 0");
    setSaving(true);
    try {
      const isEdit = !!initial?.id;
      const r = await fetch(isEdit ? `/api/products/${initial!.id}` : "/api/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Save failed");
      toast.success(isEdit ? "✓ Product updated" : "✓ Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-5 max-w-3xl">
      {/* BASICS */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold">Basic Information</h3>
        <div><label className="label">Title *</label><input className="input" value={form.title} onChange={(e) => up("title", e.target.value)} required /></div>
        <div><label className="label">Description</label><textarea className="input min-h-[120px]" value={form.description} onChange={(e) => up("description", e.target.value)} /></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><label className="label">Price (PKR) *</label><input className="input" type="number" min={0} step={0.01} value={form.price} onChange={(e) => up("price", Number(e.target.value))} required /></div>
          <div><label className="label">Original Price</label><input className="input" type="number" min={0} value={form.originalPrice ?? ""} onChange={(e) => up("originalPrice", e.target.value ? Number(e.target.value) : null)} placeholder="for discount" /></div>
          <div><label className="label">Stock</label><input className="input" type="number" min={0} value={form.stock} onChange={(e) => up("stock", Number(e.target.value))} /></div>
          <div>
            <label className="label">Category *</label>
            <select className="input" value={form.categoryId} onChange={(e) => up("categoryId", e.target.value)} required>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Fallback Emoji (shown if no image)</label>
          <div className="flex flex-wrap gap-2">
            {EMOJIS.map((e) => (
              <button type="button" key={e} onClick={() => up("emoji", e)} className={`h-10 w-10 grid place-items-center rounded-lg text-xl transition ${form.emoji === e ? "ring-2 ring-emerald-brand" : ""}`} style={{ background: "var(--bg-elev)" }}>{e}</button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => up("isFeatured", e.target.checked)} /> Featured product
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="status" checked={form.status === "active"} onChange={() => up("status", "active")} /> Active
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="status" checked={form.status === "draft"} onChange={() => up("status", "draft")} /> Draft
          </label>
        </div>
      </div>

      {/* IMAGES */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold">📷 Product Images</h3>
        <p className="text-xs text-ink-secondary">Upload up to 5 images. First one is the primary thumbnail.</p>
        <ImageUploader
          images={form.images}
          onImagesChange={(urls) => up("images", urls)}
          maxImages={5}
          folder="products"
        />
      </div>

      {/* TARGETING */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="font-semibold">🎯 Targeting</h3>
          <p className="text-xs text-ink-secondary mt-1">Show this product to specific users. Empty = show to everyone.</p>
          <p className="text-xs text-ink-muted mt-1">Tip: For more advanced targeting (bulk + category-level), open <a href="/admin/targeting" className="text-emerald-brand underline">Targeting Manager</a>.</p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Target Gender</label>
            <select className="input" value={form.targetGender} onChange={(e) => up("targetGender", e.target.value as any)}>
              <option value="all">🌐 All</option>
              <option value="male">👨 Male</option>
              <option value="female">👩 Female</option>
            </select>
          </div>
          <div><label className="label">Min Age</label><input className="input" type="number" min={5} max={99} value={form.targetAgeMin} onChange={(e) => up("targetAgeMin", Number(e.target.value))} /></div>
          <div><label className="label">Max Age</label><input className="input" type="number" min={5} max={99} value={form.targetAgeMax} onChange={(e) => up("targetAgeMax", Number(e.target.value))} /></div>
        </div>
        <div>
          <label className="label">Target Cities (empty = all cities)</label>
          <div className="flex flex-wrap gap-2">
            {PK_CITIES.map((c) => {
              const on = form.targetCities.includes(c);
              return (
                <button type="button" key={c} onClick={() => toggleArrayValue("targetCities", c)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${on ? "bg-emerald-brand text-white" : ""}`} style={!on ? { background: "var(--bg-elev)", border: "1px solid var(--border)" } : {}}>
                  {c}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="label">Target Provinces</label>
          <div className="flex flex-wrap gap-2">
            {PK_PROVINCES.map((p) => {
              const on = form.targetProvinces.includes(p);
              return (
                <button type="button" key={p} onClick={() => toggleArrayValue("targetProvinces", p)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${on ? "bg-emerald-brand text-white" : ""}`} style={!on ? { background: "var(--bg-elev)", border: "1px solid var(--border)" } : {}}>
                  {p}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn-primary">{saving ? "Saving..." : (initial?.id ? "Update Product" : "Create Product")}</button>
        <button type="button" onClick={() => router.back()} className="btn-ghost">Cancel</button>
      </div>
    </form>
  );
}

"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Users, MapPin, Layers, Filter, CheckCircle2, X, ExternalLink } from "lucide-react";
import { PK_CITIES, PK_PROVINCES } from "@/lib/constants";
import { formatPKR } from "@/lib/utils";

interface Product {
  id: string;
  title: string;
  emoji: string;
  price: number;
  discountPercent: number;
  stock: number;
  totalSold: number;
  categoryId: string;
  categoryName: string;
  targetGender: string;
  targetAgeMin: number;
  targetAgeMax: number;
  targetCities: string[];
  targetProvinces: string[];
}

interface Cat { id: string; name: string; }
interface Stats {
  total: number; targeted: number; untargeted: number;
  male: number; female: number; allGenders: number;
  citySpecific: number; provinceSpecific: number;
}

type Filter = "all" | "male" | "female" | "all_g" | "untargeted" | "targeted";

const AGE_PRESETS: { label: string; min: number; max: number }[] = [
  { label: "Teen 13-17", min: 13, max: 17 },
  { label: "Gen Z 18-24", min: 18, max: 24 },
  { label: "Young 25-34", min: 25, max: 34 },
  { label: "Adult 35-50", min: 35, max: 50 },
  { label: "All Ages", min: 13, max: 65 },
];

interface TargetingSpec {
  targetGender: string;
  targetAgeMin: number;
  targetAgeMax: number;
  targetCities: string[];
  targetProvinces: string[];
}

const DEFAULT_SPEC: TargetingSpec = {
  targetGender: "all",
  targetAgeMin: 13,
  targetAgeMax: 65,
  targetCities: [],
  targetProvinces: [],
};

export default function TargetingClient({
  products,
  categories,
  stats,
}: {
  products: Product[];
  categories: Cat[];
  stats: Stats;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    if (filter === "all") return products;
    if (filter === "untargeted") return products.filter((p) =>
      p.targetGender === "all" && p.targetAgeMin <= 13 && p.targetAgeMax >= 65 &&
      p.targetCities.length === 0 && p.targetProvinces.length === 0
    );
    if (filter === "targeted") return products.filter((p) =>
      !(p.targetGender === "all" && p.targetAgeMin <= 13 && p.targetAgeMax >= 65 &&
        p.targetCities.length === 0 && p.targetProvinces.length === 0)
    );
    if (filter === "male")    return products.filter((p) => p.targetGender === "male");
    if (filter === "female")  return products.filter((p) => p.targetGender === "female");
    if (filter === "all_g")   return products.filter((p) => p.targetGender === "all");
    return products;
  }, [filter, products]);

  function toggleSelect(id: string) {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  }
  function selectAllVisible() {
    setSelected(new Set(filtered.map((p) => p.id)));
  }
  function clearSelection() { setSelected(new Set()); }

  return (
    <div className="space-y-6">
      {/* OVERVIEW STATS */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Layers size={18} /> Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <Mini label="Products" value={stats.total} />
          <Mini label="Targeted" value={stats.targeted} accent="emerald" />
          <Mini label="Untargeted (all)" value={stats.untargeted} accent="gold" />
          <Mini label="City-specific" value={stats.citySpecific} />
        </div>
        <div className="grid grid-cols-3 gap-3 text-sm mt-3">
          <Mini label="👨 Male" value={stats.male} />
          <Mini label="👩 Female" value={stats.female} />
          <Mini label="🌐 All Genders" value={stats.allGenders} />
        </div>
      </div>

      {/* CATEGORY TARGETING */}
      <CategoryTargetingBlock categories={categories} onSaved={() => router.refresh()} />

      {/* BULK TARGETING */}
      {selected.size > 0 && (
        <BulkTargetingBlock
          selectedIds={Array.from(selected)}
          selectedCount={selected.size}
          onClear={clearSelection}
          onSaved={() => { clearSelection(); router.refresh(); }}
        />
      )}

      {/* FILTERS */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
          <h3 className="font-semibold flex items-center gap-2"><Filter size={18} /> Products</h3>
          <div className="flex flex-wrap gap-1.5">
            {([
              ["all","All"],["targeted","Targeted"],["untargeted","Untargeted"],
              ["male","👨 Male"],["female","👩 Female"],["all_g","🌐 All Gender"],
            ] as [Filter,string][]).map(([v, l]) => (
              <button key={v} onClick={() => setFilter(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === v ? "bg-emerald-brand text-white" : ""}`}
                style={filter !== v ? { background: "var(--bg-elev)", border: "1px solid var(--border)" } : {}}
              >{l}</button>
            ))}
          </div>
        </div>

        {selected.size > 0 && (
          <div className="mb-3 px-3 py-2 rounded-lg flex items-center justify-between text-xs" style={{ background: "var(--emerald-bg)", color: "var(--emerald)" }}>
            <span><CheckCircle2 size={12} className="inline mr-1" /> {selected.size} selected</span>
            <button onClick={clearSelection} className="hover:underline">Clear</button>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="mb-3">
            <button onClick={selectAllVisible} className="text-xs text-emerald-brand hover:underline">
              Select all {filtered.length} visible
            </button>
          </div>
        )}

        <div className="space-y-2">
          {filtered.length === 0 ? (
            <p className="text-center py-8 text-ink-muted text-sm">No products match this filter.</p>
          ) : filtered.map((p) => (
            <div key={p.id} className="rounded-xl p-4 flex items-center gap-4" style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
              <input
                type="checkbox"
                checked={selected.has(p.id)}
                onChange={() => toggleSelect(p.id)}
                className="h-4 w-4"
              />
              <div className="text-2xl">{p.emoji}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{p.title}</div>
                <div className="text-xs text-ink-muted">
                  {p.categoryName} · {formatPKR(p.price)}
                  {p.discountPercent > 0 && <span className="ml-1 text-gold-brand">· {p.discountPercent}% OFF</span>}
                  · Stock {p.stock} · Sold {p.totalSold}
                </div>
                <div className="text-xs mt-1 text-emerald-brand">
                  Target: {targetSummary(p)}
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button onClick={() => setEditing(p)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-brand" style={{ background: "var(--emerald-bg)" }}>
                  Edit Target
                </button>
                <Link href={`/products/${p.id}`} target="_blank" className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: "var(--bg-page)" }}>
                  <ExternalLink size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <TargetingModal
          title={`Edit Target: ${editing.title}`}
          subtitle={`${editing.categoryName} · ${formatPKR(editing.price)}`}
          initial={{
            targetGender: editing.targetGender,
            targetAgeMin: editing.targetAgeMin,
            targetAgeMax: editing.targetAgeMax,
            targetCities: editing.targetCities,
            targetProvinces: editing.targetProvinces,
          }}
          onClose={() => setEditing(null)}
          onSave={async (spec) => {
            const r = await fetch(`/api/admin/targeting/${editing.id}`, {
              method: "PUT",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(spec),
            });
            const d = await r.json();
            if (!r.ok) throw new Error(d.error || "Failed");
            toast.success("✓ Targeting updated");
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

/* ============================================== */

function Mini({ label, value, accent }: { label: string; value: number; accent?: "emerald" | "gold" }) {
  return (
    <div className="rounded-lg p-3" style={{ background: accent === "emerald" ? "var(--emerald-bg)" : accent === "gold" ? "var(--gold-bg)" : "var(--bg-elev)" }}>
      <div className="text-xs text-ink-secondary">{label}</div>
      <div className="text-xl font-bold mt-0.5">{value}</div>
    </div>
  );
}

function targetSummary(p: Product) {
  const parts: string[] = [];
  parts.push(p.targetGender === "all" ? "🌐 All" : p.targetGender === "male" ? "👨 Male" : "👩 Female");
  parts.push(`${p.targetAgeMin}-${p.targetAgeMax}y`);
  parts.push(p.targetCities.length === 0 ? "All cities" : `${p.targetCities.length} citi${p.targetCities.length === 1 ? "y" : "es"}`);
  if (p.targetProvinces.length > 0) parts.push(`${p.targetProvinces.length} province(s)`);
  return parts.join(" · ");
}

/* ============================================== */

function CategoryTargetingBlock({ categories, onSaved }: { categories: Cat[]; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [catId, setCatId] = useState(categories[0]?.id || "");
  const [saving, setSaving] = useState(false);
  const [spec, setSpec] = useState<TargetingSpec>(DEFAULT_SPEC);

  async function apply() {
    if (!catId) return toast.error("Pick a category");
    if (!confirm(`Apply this targeting to ALL products in this category? This will overwrite each product's current targeting.`)) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/admin/targeting/category/${catId}`, {
        method: "PUT", headers: { "content-type": "application/json" },
        body: JSON.stringify(spec),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success(`✓ Updated ${d.updated} product(s)`);
      onSaved();
      setOpen(false);
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div className="glass rounded-2xl p-5">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between text-left">
        <div>
          <h3 className="font-semibold flex items-center gap-2"><Layers size={18} /> Category Targeting</h3>
          <p className="text-xs text-ink-secondary mt-1">Apply targeting to ALL products in a category at once.</p>
        </div>
        <span className="text-emerald-brand text-sm">{open ? "Hide" : "Open"}</span>
      </button>
      {open && (
        <div className="mt-4 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
          <label className="label">Category</label>
          <select className="input mb-4" value={catId} onChange={(e) => setCatId(e.target.value)}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <SpecEditor spec={spec} onChange={setSpec} />
          <button onClick={apply} disabled={saving} className="btn-primary mt-4 w-full">
            {saving ? "Applying..." : "Apply to All Products in Category"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================== */

function BulkTargetingBlock({ selectedIds, selectedCount, onClear, onSaved }: {
  selectedIds: string[]; selectedCount: number; onClear: () => void; onSaved: () => void;
}) {
  const [spec, setSpec] = useState<TargetingSpec>(DEFAULT_SPEC);
  const [saving, setSaving] = useState(false);

  async function apply() {
    setSaving(true);
    try {
      const r = await fetch("/api/admin/targeting", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ productIds: selectedIds, ...spec }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success(`✓ Updated ${d.updated} product(s)`);
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div className="glass rounded-2xl p-5 border-2" style={{ borderColor: "var(--emerald)" }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold flex items-center gap-2"><Users size={18} className="text-emerald-brand" /> Bulk Targeting ({selectedCount} selected)</h3>
        <button onClick={onClear} className="text-xs text-ink-muted hover:underline">Clear selection</button>
      </div>
      <SpecEditor spec={spec} onChange={setSpec} />
      <button onClick={apply} disabled={saving} className="btn-primary mt-4 w-full">
        {saving ? "Applying..." : `Apply to ${selectedCount} Selected Product${selectedCount === 1 ? "" : "s"}`}
      </button>
    </div>
  );
}

/* ============================================== */

function TargetingModal({ title, subtitle, initial, onClose, onSave }: {
  title: string;
  subtitle?: string;
  initial: TargetingSpec;
  onClose: () => void;
  onSave: (s: TargetingSpec) => Promise<void>;
}) {
  const [spec, setSpec] = useState<TargetingSpec>(initial);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try { await onSave(spec); }
    catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4">
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl p-6 relative max-h-[90vh] overflow-y-auto" style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
        <button onClick={onClose} className="absolute top-3 right-3 text-ink-muted"><X size={18} /></button>
        <h3 className="text-lg font-bold">🎯 {title}</h3>
        {subtitle && <p className="text-xs text-ink-secondary mt-1 mb-4">{subtitle}</p>}
        <SpecEditor spec={spec} onChange={setSpec} />
        <button onClick={save} disabled={saving} className="btn-primary w-full mt-5">
          {saving ? "Saving..." : "💾 Save Targeting"}
        </button>
      </div>
    </div>
  );
}

/* ============================================== */

function SpecEditor({ spec, onChange }: { spec: TargetingSpec; onChange: (s: TargetingSpec) => void }) {
  function up<K extends keyof TargetingSpec>(k: K, v: TargetingSpec[K]) { onChange({ ...spec, [k]: v }); }
  function toggleCity(c: string) {
    up("targetCities", spec.targetCities.includes(c) ? spec.targetCities.filter((x) => x !== c) : [...spec.targetCities, c]);
  }
  function toggleProvince(p: string) {
    up("targetProvinces", spec.targetProvinces.includes(p) ? spec.targetProvinces.filter((x) => x !== p) : [...spec.targetProvinces, p]);
  }

  return (
    <div className="space-y-4">
      {/* GENDER */}
      <div>
        <label className="label">Gender</label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { v: "all",    l: "🌐 All" },
            { v: "male",   l: "👨 Male" },
            { v: "female", l: "👩 Female" },
          ].map((o) => {
            const on = spec.targetGender === o.v;
            return (
              <button type="button" key={o.v} onClick={() => up("targetGender", o.v)}
                className={`py-2 rounded-lg text-sm font-medium ${on ? "bg-emerald-brand text-white" : ""}`}
                style={!on ? { background: "var(--bg-page)", border: "1px solid var(--border)" } : {}}>
                {o.l}
              </button>
            );
          })}
        </div>
      </div>

      {/* AGE */}
      <div>
        <label className="label">Age Range</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {AGE_PRESETS.map((p) => (
            <button type="button" key={p.label}
              onClick={() => onChange({ ...spec, targetAgeMin: p.min, targetAgeMax: p.max })}
              className="px-2.5 py-1 rounded-md text-xs"
              style={{ background: "var(--bg-page)", border: "1px solid var(--border)" }}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input className="input" type="number" min={5} max={99} value={spec.targetAgeMin}
            onChange={(e) => up("targetAgeMin", Number(e.target.value))} placeholder="Min" />
          <input className="input" type="number" min={5} max={99} value={spec.targetAgeMax}
            onChange={(e) => up("targetAgeMax", Number(e.target.value))} placeholder="Max" />
        </div>
      </div>

      {/* CITIES */}
      <div>
        <label className="label">Cities ({spec.targetCities.length === 0 ? "all cities" : spec.targetCities.length + " selected"})</label>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => up("targetCities", [])}
            className={`px-3 py-1.5 rounded-lg text-xs ${spec.targetCities.length === 0 ? "bg-emerald-brand text-white" : ""}`}
            style={spec.targetCities.length !== 0 ? { background: "var(--bg-page)", border: "1px solid var(--border)" } : {}}>
            🌐 All
          </button>
          {PK_CITIES.map((c) => {
            const on = spec.targetCities.includes(c);
            return (
              <button type="button" key={c} onClick={() => toggleCity(c)}
                className={`px-3 py-1.5 rounded-lg text-xs ${on ? "bg-emerald-brand text-white" : ""}`}
                style={!on ? { background: "var(--bg-page)", border: "1px solid var(--border)" } : {}}>
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* PROVINCES */}
      <div>
        <label className="label">Provinces ({spec.targetProvinces.length === 0 ? "all provinces" : spec.targetProvinces.length + " selected"})</label>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => up("targetProvinces", [])}
            className={`px-3 py-1.5 rounded-lg text-xs ${spec.targetProvinces.length === 0 ? "bg-emerald-brand text-white" : ""}`}
            style={spec.targetProvinces.length !== 0 ? { background: "var(--bg-page)", border: "1px solid var(--border)" } : {}}>
            🌐 All
          </button>
          {PK_PROVINCES.map((p) => {
            const on = spec.targetProvinces.includes(p);
            return (
              <button type="button" key={p} onClick={() => toggleProvince(p)}
                className={`px-3 py-1.5 rounded-lg text-xs ${on ? "bg-emerald-brand text-white" : ""}`}
                style={!on ? { background: "var(--bg-page)", border: "1px solid var(--border)" } : {}}>
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* PREVIEW */}
      <div className="rounded-lg p-3 text-sm" style={{ background: "var(--emerald-bg)", color: "var(--emerald)" }}>
        <MapPin size={12} className="inline mr-1" />
        <strong>Will show to:</strong>{" "}
        {spec.targetGender === "all" ? "Everyone" : spec.targetGender === "male" ? "Males" : "Females"},
        {" "}aged {spec.targetAgeMin}–{spec.targetAgeMax},
        {" "}in {spec.targetCities.length === 0 ? "all cities" : spec.targetCities.join(", ")}
        {spec.targetProvinces.length > 0 && ` (${spec.targetProvinces.join(", ")})`}
      </div>
    </div>
  );
}

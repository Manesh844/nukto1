"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, Trash2 } from "lucide-react";

export default function CouponsClient({ initialCoupons }: { initialCoupons: any[] }) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initialCoupons);
  const [modal, setModal] = useState(false);

  async function del(id: string) {
    if (!confirm("Delete this coupon?")) return;
    const r = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    if (!r.ok) return toast.error("Failed");
    toast.success("Deleted");
    setCoupons(coupons.filter(c => c.id !== id));
    router.refresh();
  }

  async function toggleActive(c: any) {
    const r = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (!r.ok) return toast.error("Failed");
    setCoupons(coupons.map(x => x.id === c.id ? { ...x, isActive: !x.isActive } : x));
  }

  return (
    <>
      <button onClick={() => setModal(true)} className="btn-primary mb-5"><Plus size={16} /> Create Coupon</button>

      <div className="glass rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead style={{ background: "var(--bg-elev)" }} className="text-xs uppercase text-ink-muted text-left">
            <tr>
              <th className="px-4 py-3">Code</th><th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th><th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Expires</th><th className="px-4 py-3">Active</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-ink-muted">No coupons yet.</td></tr>
            ) : coupons.map(c => (
              <tr key={c.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                <td className="px-4 py-3 font-mono font-bold text-emerald-brand">{c.code}</td>
                <td className="px-4 py-3">{c.discountType === "percentage" ? `${c.discountValue}%` : `Rs. ${c.discountValue}`}</td>
                <td className="px-4 py-3">{c.minOrderAmount ? `Rs. ${c.minOrderAmount}` : "—"}</td>
                <td className="px-4 py-3">{c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ""}</td>
                <td className="px-4 py-3 text-xs">{c.expiresAt || "—"}</td>
                <td className="px-4 py-3"><button onClick={() => toggleActive(c)} className={`px-2 py-0.5 rounded-md text-xs ${c.isActive ? "text-emerald-brand" : "text-red-400"}`} style={{ background: c.isActive ? "var(--emerald-bg)" : "rgba(239,68,68,0.12)" }}>{c.isActive ? "Active" : "Inactive"}</button></td>
                <td className="px-4 py-3"><button onClick={() => del(c.id)} className="grid h-7 w-7 place-items-center rounded text-red-400" style={{ background: "var(--bg-elev)" }}><Trash2 size={12} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && <CouponModal onClose={() => setModal(false)} onSaved={() => { setModal(false); router.refresh(); }} />}
    </>
  );
}

function CouponModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    code: "", description: "", discountType: "percentage", discountValue: 10,
    minOrderAmount: "", maxDiscountAmount: "", usageLimit: "",
    perUserLimit: 1, startsAt: "", expiresAt: "", isActive: true,
  });
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await fetch("/api/admin/coupons", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("Coupon created");
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur p-4">
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl p-6 relative max-h-[90vh] overflow-y-auto" style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
        <button type="button" onClick={onClose} className="absolute top-3 right-3 text-ink-muted"><X size={18} /></button>
        <h3 className="text-lg font-bold mb-4">Create Coupon</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Code *</label><input className="input uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required /></div>
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                <option value="percentage">Percentage %</option><option value="fixed">Fixed Amount</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Value *</label><input className="input" type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} required /></div>
            <div><label className="label">Min order</label><input className="input" type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} /></div>
            <div><label className="label">Max discount</label><input className="input" type="number" value={form.maxDiscountAmount} onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Usage limit</label><input className="input" type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} /></div>
            <div><label className="label">Per user limit</label><input className="input" type="number" value={form.perUserLimit} onChange={(e) => setForm({ ...form, perUserLimit: Number(e.target.value) })} /></div>
            <div><label className="label">Expires</label><input className="input" type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></div>
          </div>
          <div><label className="label">Description</label><input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        </div>
        <button disabled={saving} className="btn-primary w-full mt-5">{saving ? "Creating..." : "Create Coupon"}</button>
      </form>
    </div>
  );
}

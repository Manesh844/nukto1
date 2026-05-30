"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, MapPin, Trash2, Star } from "lucide-react";
import { PK_CITIES, PK_PROVINCES } from "@/lib/constants";

interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  province?: string | null;
  postalCode?: string | null;
  isDefault: boolean;
}

export default function AddressesClient({ initialAddresses }: { initialAddresses: Address[] }) {
  const router = useRouter();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [modal, setModal] = useState<{ editing?: Address } | null>(null);

  async function del(id: string) {
    if (!confirm("Delete this address?")) return;
    const r = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    if (!r.ok) return toast.error("Failed");
    toast.success("Deleted");
    setAddresses(addresses.filter((a) => a.id !== id));
    router.refresh();
  }

  async function setDefault(id: string) {
    await fetch(`/api/addresses/${id}`, {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    toast.success("Set as default");
    setAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
    router.refresh();
  }

  return (
    <>
      <button onClick={() => setModal({})} className="btn-primary mb-5"><Plus size={16} /> Add Address</button>

      {addresses.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-ink-secondary">
          <MapPin size={32} className="mx-auto mb-3 text-ink-muted" />
          No saved addresses yet. Add one for faster checkout.
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((a) => (
            <div key={a.id} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <strong>{a.label}</strong>
                    {a.isDefault && <span className="px-2 py-0.5 rounded-md text-xs text-emerald-brand" style={{ background: "var(--emerald-bg)" }}>Default</span>}
                  </div>
                  <div className="text-sm">{a.fullName} · {a.phone}</div>
                  <div className="text-sm text-ink-secondary mt-1">
                    {a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ""}
                  </div>
                  <div className="text-sm text-ink-muted">{a.city}, {a.province} {a.postalCode || ""}</div>
                </div>
                <div className="flex gap-1">
                  {!a.isDefault && (
                    <button onClick={() => setDefault(a.id)} className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: "var(--bg-elev)" }} title="Set as default">
                      <Star size={13} />
                    </button>
                  )}
                  <button onClick={() => setModal({ editing: a })} className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: "var(--bg-elev)" }}>Edit</button>
                  <button onClick={() => del(a.id)} className="grid h-8 w-8 place-items-center rounded-lg text-red-400" style={{ background: "var(--bg-elev)" }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <AddressModal editing={modal.editing} onClose={() => setModal(null)} onSaved={() => { setModal(null); router.refresh(); }} />}
    </>
  );
}

function AddressModal({ editing, onClose, onSaved }: { editing?: Address; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    label: editing?.label || "Home",
    fullName: editing?.fullName || "",
    phone: editing?.phone || "",
    addressLine1: editing?.addressLine1 || "",
    addressLine2: editing?.addressLine2 || "",
    city: editing?.city || "Karachi",
    province: editing?.province || "Sindh",
    postalCode: editing?.postalCode || "",
    isDefault: editing?.isDefault || false,
  });
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/addresses/${editing.id}` : "/api/addresses";
      const r = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success(editing ? "Updated" : "Address saved");
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur p-4">
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl p-6 relative max-h-[90vh] overflow-y-auto" style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
        <button type="button" onClick={onClose} className="absolute top-3 right-3 text-ink-muted"><X size={18} /></button>
        <h3 className="text-lg font-bold mb-4">{editing ? "Edit Address" : "Add Address"}</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Label</label><input className="input" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Home / Office" /></div>
            <div><label className="label">Full Name *</label><input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
          </div>
          <div><label className="label">Phone *</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
          <div><label className="label">Address Line 1 *</label><input className="input" value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} required /></div>
          <div><label className="label">Address Line 2</label><input className="input" value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">City *</label>
              <select className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>{PK_CITIES.map(c => <option key={c}>{c}</option>)}</select>
            </div>
            <div>
              <label className="label">Province *</label>
              <select className="input" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>{PK_PROVINCES.map(p => <option key={p}>{p}</option>)}</select>
            </div>
            <div><label className="label">Postal Code</label><input className="input" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} /> Set as default address
          </label>
        </div>
        <button disabled={saving} className="btn-primary w-full mt-5">{saving ? "Saving..." : (editing ? "Update" : "Save Address")}</button>
      </form>
    </div>
  );
}

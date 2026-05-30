"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PK_CITIES, PK_PROVINCES } from "@/lib/constants";

interface UserData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  city: string;
  province: string;
  dateOfBirth: string;
}

export default function SettingsForm({ user }: { user: UserData }) {
  const router = useRouter();
  const [form, setForm] = useState(user);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  function up<K extends keyof UserData>(k: K, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await fetch("/api/account/profile", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("✓ Profile updated!");
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.next.length < 8) return toast.error("New password must be 8+ chars");
    if (pw.next !== pw.confirm) return toast.error("Passwords don't match");
    try {
      const r = await fetch("/api/account/password", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(pw),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("✓ Password changed");
      setPw({ current: "", next: "", confirm: "" });
    } catch (e: any) { toast.error(e.message); }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="glass rounded-2xl p-6 grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><label className="label">Full Name</label><input className="input" value={form.fullName} onChange={(e) => up("fullName", e.target.value)} /></div>
        <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={(e) => up("email", e.target.value)} /></div>
        <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => up("phone", e.target.value)} /></div>
        <div>
          <label className="label">Gender</label>
          <select className="input" value={form.gender} onChange={(e) => up("gender", e.target.value)}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
        <div>
          <label className="label">City</label>
          <select className="input" value={form.city} onChange={(e) => up("city", e.target.value)}>{PK_CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div>
          <label className="label">Province</label>
          <select className="input" value={form.province} onChange={(e) => up("province", e.target.value)}>
            <option value="">— Select —</option>
            {PK_PROVINCES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div><label className="label">Date of Birth</label><input className="input" type="date" value={form.dateOfBirth} onChange={(e) => up("dateOfBirth", e.target.value)} /></div>
        <button disabled={saving} className="btn-primary md:col-span-2">{saving ? "Saving..." : "Save Profile"}</button>
      </form>

      <form onSubmit={changePassword} className="glass rounded-2xl p-6 space-y-3">
        <h3 className="font-semibold">Change Password</h3>
        <input className="input" type="password" placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
        <input className="input" type="password" placeholder="New password (min 8 chars)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required minLength={8} />
        <input className="input" type="password" placeholder="Confirm new password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
        <button className="btn-ghost w-full">Update Password</button>
      </form>
    </div>
  );
}

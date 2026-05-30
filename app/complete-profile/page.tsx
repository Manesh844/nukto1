"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import Logo from "@/components/layout/Logo";
import { PK_CITIES, PK_PROVINCES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default function CompleteProfilePage() {
  const router = useRouter();
  const [pending, setPending] = useState<{ email: string; name: string; picture?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: "", username: "", phone: "", gender: "Male", dateOfBirth: "",
    city: "Karachi", province: "Sindh", agreedToTerms: false, referralCode: "",
  });

  useEffect(() => {
    fetch("/api/auth/google/complete").then(r => r.json()).then(d => {
      if (d.pending) {
        setPending(d.pending);
        setForm(f => ({
          ...f,
          fullName: d.pending.name,
          username: d.pending.email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, ""),
        }));
      } else {
        toast.error("Google session expired");
        router.push("/login");
      }
      setLoading(false);
    });
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.agreedToTerms) return toast.error("Please accept the Terms");
    setSaving(true);
    try {
      const r = await fetch("/api/auth/google/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("Welcome to Nukta.Shop! 🎉");
      router.push("/account/settings");
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  if (loading) return <SiteShell><div className="mx-auto max-w-2xl px-5 py-12 text-center text-ink-secondary">Loading…</div></SiteShell>;
  if (!pending) return null;

  return (
    <SiteShell>
      <section className="mx-auto max-w-2xl px-5 py-12">
        <div className="text-center mb-7">
          <Logo className="justify-center" />
          <h1 className="text-2xl font-bold mt-4">🎉 Almost there!</h1>
          <p className="text-ink-secondary text-sm mt-1">Just a few more details to complete your profile</p>
        </div>

        <div className="glass rounded-2xl p-4 flex items-center gap-4 mb-5">
          {pending.picture && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pending.picture} alt="Google avatar" className="h-14 w-14 rounded-full" />
          )}
          <div>
            <div className="text-xs text-ink-muted">Signed in with Google as</div>
            <div className="font-semibold">{pending.email}</div>
          </div>
        </div>

        <form onSubmit={submit} className="glass rounded-2xl p-6 grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2"><label className="label">Full Name *</label><input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
          <div><label className="label">Username *</label><input className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.replace(/[^a-zA-Z0-9_]/g, "") })} required minLength={3} /></div>
          <div><label className="label">Phone (03XX-XXXXXXX) *</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required pattern="^03\d{2}-?\d{7}$" /></div>
          <div>
            <label className="label">Gender *</label>
            <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div><label className="label">Date of Birth</label><input className="input" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} /></div>
          <div>
            <label className="label">City *</label>
            <select className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>{PK_CITIES.map(c => <option key={c}>{c}</option>)}</select>
          </div>
          <div>
            <label className="label">Province *</label>
            <select className="input" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>{PK_PROVINCES.map(p => <option key={p}>{p}</option>)}</select>
          </div>
          <div className="md:col-span-2">
            <label className="label">Referral Code (optional)</label>
            <input className="input font-mono uppercase" value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value.toUpperCase() })} />
          </div>
          <label className="md:col-span-2 flex items-start gap-2 text-sm text-ink-secondary">
            <input type="checkbox" checked={form.agreedToTerms} onChange={(e) => setForm({ ...form, agreedToTerms: e.target.checked })} className="mt-1" />
            <span>I agree to the <a href="/terms" className="text-emerald-brand underline">Terms &amp; Conditions</a></span>
          </label>
          <button disabled={saving} className="btn-primary md:col-span-2">{saving ? "Creating..." : "Complete Signup"}</button>
        </form>
      </section>
    </SiteShell>
  );
}

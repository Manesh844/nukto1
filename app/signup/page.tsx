"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Gift } from "lucide-react";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import Logo from "@/components/layout/Logo";
import WelcomeBalloon from "@/components/auth/WelcomeBalloon";
import GoogleButton from "@/components/auth/GoogleButton";
import Captcha from "@/components/common/Captcha";
import { PK_CITIES, PK_PROVINCES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="mx-auto max-w-2xl px-5 py-12 text-center text-ink-secondary">Loading…</div>}>
        <SignupInner />
      </Suspense>
    </SiteShell>
  );
}

function SignupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({
    fullName: "", username: "", email: "", password: "", confirm: "",
    phone: "", gender: "Male", dateOfBirth: "", city: "Karachi", province: "Sindh", referralCode: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [show, setShow] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [welcomeName, setWelcomeName] = useState<string | null>(null);

  useEffect(() => {
    const ref = params.get("ref");
    if (ref) setForm((f) => ({ ...f, referralCode: ref.toUpperCase() }));
  }, [params]);

  function up<K extends keyof typeof form>(k: K, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error("Passwords don't match");
    if (form.password.length < 8) return toast.error("Password must be at least 8 characters");
    if (!agreed) return toast.error("Please accept the Terms & Conditions");
    if (!captchaToken) return toast.error("Please complete the captcha");

    setLoading(true);
    try {
      const r = await fetch("/api/auth/signup", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, agreedToTerms: agreed, captchaToken }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Signup failed");
      setWelcomeName(data.user.fullName);
    } catch (e: any) {
      toast.error(e.message);
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-5 py-12">
      {welcomeName && (
        <WelcomeBalloon name={welcomeName} onDone={() => { router.push("/account/settings"); router.refresh(); }} />
      )}

      <div className="text-center mb-7">
        <Logo className="justify-center" />
        <h1 className="text-2xl font-bold mt-4">Create your account</h1>
        <p className="text-ink-secondary text-sm mt-1">Join Nukta.Shop and start earning Nukta Coins.</p>
      </div>

      <div className="mb-5 max-w-sm mx-auto">
        <GoogleButton label="Continue with Google" />
      </div>

      <div className="relative my-5 text-center">
        <hr style={{ borderColor: "var(--border)" }} />
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 text-xs text-ink-muted" style={{ background: "var(--bg-page)" }}>or sign up with email</span>
      </div>

      {form.referralCode && (
        <div className="mb-4 glass rounded-2xl p-4 flex items-center gap-3" style={{ borderColor: "var(--gold)" }}>
          <Gift size={20} className="text-gold-brand" />
          <div className="text-sm">You were invited by <strong className="text-gold-brand font-mono">{form.referralCode}</strong>. They'll earn 5% on your orders.</div>
        </div>
      )}

      <form onSubmit={submit} className="glass rounded-2xl p-6 grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><label className="label">Full Name *</label><input className="input" value={form.fullName} onChange={(e) => up("fullName", e.target.value)} required /></div>
        <div><label className="label">Username *</label><input className="input" value={form.username} onChange={(e) => up("username", e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))} required minLength={3} /></div>
        <div><label className="label">Email *</label><input className="input" type="email" value={form.email} onChange={(e) => up("email", e.target.value)} required /></div>
        <div>
          <label className="label">Password *</label>
          <div className="relative">
            <input className="input pr-10" type={show ? "text" : "password"} value={form.password} onChange={(e) => up("password", e.target.value)} required minLength={8} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
        </div>
        <div><label className="label">Confirm Password *</label><input className="input" type={show ? "text" : "password"} value={form.confirm} onChange={(e) => up("confirm", e.target.value)} required /></div>
        <div><label className="label">Phone (03XX-XXXXXXX) *</label><input className="input" value={form.phone} onChange={(e) => up("phone", e.target.value)} required pattern="^03\d{2}-?\d{7}$" placeholder="0342-0286170" /></div>
        <div>
          <label className="label">Gender *</label>
          <select className="input" value={form.gender} onChange={(e) => up("gender", e.target.value)}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
        <div><label className="label">Date of Birth</label><input className="input" type="date" value={form.dateOfBirth} onChange={(e) => up("dateOfBirth", e.target.value)} /></div>
        <div>
          <label className="label">City *</label>
          <select className="input" value={form.city} onChange={(e) => up("city", e.target.value)}>{PK_CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div>
          <label className="label">Province *</label>
          <select className="input" value={form.province} onChange={(e) => up("province", e.target.value)}>{PK_PROVINCES.map((p) => <option key={p}>{p}</option>)}</select>
        </div>
        <div className="md:col-span-2">
          <label className="label">Referral Code (optional)</label>
          <input className="input font-mono uppercase" value={form.referralCode} onChange={(e) => up("referralCode", e.target.value.toUpperCase())} />
        </div>
        <label className="md:col-span-2 flex items-start gap-2 text-sm text-ink-secondary">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1" />
          <span>I agree to the <Link href="/terms" className="text-emerald-brand underline">Terms &amp; Conditions</Link></span>
        </label>
        <div className="md:col-span-2"><Captcha onVerify={setCaptchaToken} /></div>
        <button disabled={loading || !!welcomeName} className="btn-primary md:col-span-2">{loading || welcomeName ? "Creating..." : "Create Account"}</button>
        <p className="md:col-span-2 text-center text-sm text-ink-secondary">Already have an account? <Link href="/login" className="text-emerald-brand font-semibold">Log in</Link></p>
      </form>
    </section>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import Logo from "@/components/layout/Logo";
import Captcha from "@/components/common/Captcha";

export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!captchaToken) return toast.error("Please complete the captcha");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, captchaToken }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setSent(true);
      toast.success("Check your email for the reset link");
    } catch (e: any) {
      toast.error(e.message);
    } finally { setLoading(false); }
  }

  return (
    <SiteShell>
      <section className="mx-auto max-w-md px-5 py-14">
        <div className="text-center mb-8">
          <Logo className="justify-center" />
          <h1 className="text-2xl font-bold mt-4">Forgot password?</h1>
          <p className="text-ink-secondary text-sm mt-1">We'll email you a reset link</p>
        </div>
        {sent ? (
          <div className="glass rounded-2xl p-6 text-center">
            <div className="text-5xl mb-3">📧</div>
            <h2 className="text-lg font-bold mb-2">Check your inbox</h2>
            <p className="text-sm text-ink-secondary mb-4">If an account exists for <strong>{email}</strong>, you'll receive a password reset link within a minute.</p>
            <Link href="/login" className="btn-primary inline-flex">Back to login</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="glass rounded-2xl p-6 space-y-4">
            <div>
              <label className="label">Email address</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            </div>
            <Captcha onVerify={setCaptchaToken} />
            <button disabled={loading} className="btn-primary w-full">{loading ? "Sending..." : "Send Reset Link"}</button>
            <p className="text-center text-sm text-ink-secondary">
              Remember it? <Link href="/login" className="text-emerald-brand font-semibold">Log in</Link>
            </p>
          </form>
        )}
      </section>
    </SiteShell>
  );
}

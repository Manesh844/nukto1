"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import Logo from "@/components/layout/Logo";

export const dynamic = "force-dynamic";

export default function ResetPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="mx-auto max-w-md px-5 py-14 text-center text-ink-secondary">Loading…</div>}>
        <Inner />
      </Suspense>
    </SiteShell>
  );
}

function Inner() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw !== confirm) return toast.error("Passwords don't match");
    if (pw.length < 8) return toast.error("Password must be 8+ characters");
    if (!token) return toast.error("Missing reset token");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password: pw }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("✓ Password reset! Please log in.");
      router.push("/login");
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  if (!token) {
    return (
      <section className="mx-auto max-w-md px-5 py-14 text-center">
        <p className="text-red-400">Invalid reset link.</p>
        <Link href="/forgot-password" className="btn-primary mt-4 inline-flex">Request new link</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md px-5 py-14">
      <div className="text-center mb-8">
        <Logo className="justify-center" />
        <h1 className="text-2xl font-bold mt-4">Reset your password</h1>
      </div>
      <form onSubmit={submit} className="glass rounded-2xl p-6 space-y-4">
        <div>
          <label className="label">New password</label>
          <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={8} autoFocus />
        </div>
        <div>
          <label className="label">Confirm new password</label>
          <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? "Resetting..." : "Reset Password"}</button>
      </form>
    </section>
  );
}

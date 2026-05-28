"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import Logo from "@/components/layout/Logo";

// Opt out of static prerendering — this page reads ?redirect= and uses cookies.
export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="mx-auto max-w-md px-5 py-14 text-center text-ink-secondary">Loading…</div>}>
        <LoginInner />
      </Suspense>
    </SiteShell>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/account";
  const [handle, setHandle] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ handle, password, remember }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Login failed");
      toast.success(`Welcome back, ${data.user.fullName}!`);
      router.push(redirect);
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally { setLoading(false); }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-14">
      <div className="text-center mb-8">
        <Logo className="justify-center" />
        <h1 className="text-2xl font-bold mt-4">Welcome back</h1>
        <p className="text-ink-secondary text-sm mt-1">Log in to your Nukta account</p>
      </div>
      <form onSubmit={submit} className="glass rounded-2xl p-6 space-y-4">
        <div>
          <label className="label">Email or Username</label>
          <input className="input" value={handle} onChange={(e) => setHandle(e.target.value)} required autoComplete="username" />
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input className="input pr-10" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-ink-secondary"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label>
          <a className="text-emerald-brand hover:underline" href="#">Forgot password?</a>
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? "Logging in..." : "Log in"}</button>
        <p className="text-center text-sm text-ink-secondary">No account yet? <Link href="/signup" className="text-emerald-brand font-semibold">Create one</Link></p>
      </form>
    </section>
  );
}

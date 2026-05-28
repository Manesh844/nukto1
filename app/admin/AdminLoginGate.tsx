"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function AdminLoginGate() {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/auth/admin-login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: u, password: p }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Failed");
      toast.success("Welcome, admin");
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen grid place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-sm glass rounded-2xl p-7">
        <div className="flex items-center gap-2 mb-5">
          <ShieldAlert className="text-emerald-brand" size={22} />
          <h1 className="text-xl font-bold">Admin Access</h1>
        </div>
        <p className="text-xs text-ink-muted mb-5">Restricted area. Authorized personnel only.</p>
        <label className="label">Username</label>
        <input className="input mb-3" value={u} onChange={(e) => setU(e.target.value)} required autoFocus />
        <label className="label">Password</label>
        <div className="relative mb-5">
          <input className="input pr-10" type={show ? "text" : "password"} value={p} onChange={(e) => setP(e.target.value)} required />
          <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? "Verifying..." : "Sign in"}</button>
      </form>
    </div>
  );
}

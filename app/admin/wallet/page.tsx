"use client";

export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { formatPKR, formatDate } from "@/lib/utils";

export default function AdminWallet() {
  const [tab, setTab] = useState<"deposits" | "withdrawals" | "all">("deposits");
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [proofModal, setProofModal] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [d, w] = await Promise.all([
        fetch("/api/admin/deposits").then((r) => r.json()),
        fetch("/api/admin/withdrawals").then((r) => r.json()),
      ]);
      setDeposits(d.deposits || []);
      setWithdrawals(w.withdrawals || []);
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function act(kind: "deposits" | "withdrawals", id: string, action: "approve" | "reject") {
    const r = await fetch(`/api/admin/${kind}/${id}`, {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const d = await r.json();
    if (!r.ok) return toast.error(d.error || "Failed");
    toast.success(`Transaction ${action}d`);
    load();
  }

  const all = [...deposits, ...withdrawals].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const list = tab === "deposits" ? deposits : tab === "withdrawals" ? withdrawals : all;

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Wallet Management</h1>
      <p className="text-sm text-ink-secondary mb-6">Approve deposits, process withdrawals</p>

      <div className="flex gap-2 mb-5">
        {(["deposits", "withdrawals", "all"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm capitalize ${tab === t ? "bg-emerald-brand text-[#06281b] font-semibold" : "bg-white/[0.04] border border-white/10 hover:bg-white/[0.08]"}`}>
            {t} {t !== "all" && <span className="ml-1 text-xs opacity-70">({(t === "deposits" ? deposits : withdrawals).filter((x) => x.status === "pending").length})</span>}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Proof</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-ink-muted">Loading...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-ink-muted">Nothing here yet.</td></tr>
              ) : list.map((t: any) => (
                <tr key={t.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><div className="font-semibold">{t.user?.fullName || "—"}</div><div className="text-xs text-ink-muted">@{t.user?.username}</div></td>
                  <td className="px-4 py-3 capitalize">{t.type}</td>
                  <td className="px-4 py-3 font-bold">{formatPKR(t.amount)}</td>
                  <td className="px-4 py-3 capitalize">{t.method}</td>
                  <td className="px-4 py-3 font-mono text-xs">{t.transactionRef || t.accountNumber || "—"}</td>
                  <td className="px-4 py-3">
                    {t.proofUrl ? (
                      <button onClick={() => setProofModal(t.proofUrl)} className="text-emerald-brand text-xs underline">View</button>
                    ) : <span className="text-ink-muted text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(t.createdAt)}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-md text-xs ${t.status === "approved" ? "bg-emerald-brand/15 text-emerald-brand" : t.status === "rejected" ? "bg-red-500/15 text-red-300" : "bg-gold-brand/15 text-gold-brand"}`}>{t.status}</span></td>
                  <td className="px-4 py-3">
                    {t.status === "pending" && (
                      <div className="flex gap-1">
                        <button onClick={() => act(t.type === "deposit" ? "deposits" : "withdrawals", t.id, "approve")} className="px-2 py-1 rounded-md bg-emerald-brand/15 text-emerald-brand text-xs font-semibold hover:bg-emerald-brand hover:text-[#06281b]">Approve</button>
                        <button onClick={() => act(t.type === "deposit" ? "deposits" : "withdrawals", t.id, "reject")} className="px-2 py-1 rounded-md bg-red-500/15 text-red-300 text-xs font-semibold hover:bg-red-500 hover:text-white">Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {proofModal && (
        <div onClick={() => setProofModal(null)} className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur p-4">
          <img src={proofModal} alt="Payment proof" className="max-h-[85vh] max-w-full rounded-2xl border border-white/20" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

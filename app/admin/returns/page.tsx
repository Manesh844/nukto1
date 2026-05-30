"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { formatDate, formatPKR } from "@/lib/utils";

export default function AdminReturns() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/admin/returns");
    const d = await r.json();
    setRequests(d.requests || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function act(id: string, action: "approve" | "reject" | "complete") {
    const note = prompt(`Note (optional):`) || "";
    const r = await fetch(`/api/admin/returns/${id}`, {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, adminNotes: note }),
    });
    if (!r.ok) return toast.error("Failed");
    toast.success(`Return ${action}d`);
    load();
  }

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Return Requests</h1>
      {loading ? <div className="text-ink-secondary text-sm">Loading…</div> : requests.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-ink-muted">No return requests.</div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="glass rounded-2xl p-5">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-mono text-sm text-emerald-brand">{r.order.orderNumber}</div>
                  <div className="text-sm">{r.user.fullName} <span className="text-xs text-ink-muted">· {r.user.email}</span></div>
                  <div className="text-xs text-ink-muted">{formatDate(r.createdAt)} · {formatPKR(r.order.totalAmount)}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-md text-xs ${r.status === "approved" || r.status === "completed" ? "text-emerald-brand" : r.status === "rejected" ? "text-red-400" : "text-gold-brand"}`} style={{ background: r.status === "approved" || r.status === "completed" ? "var(--emerald-bg)" : r.status === "rejected" ? "rgba(239,68,68,0.12)" : "var(--gold-bg)" }}>{r.status}</span>
              </div>
              <div className="text-sm"><strong>Reason:</strong> {r.reason}</div>
              {r.description && <div className="text-sm text-ink-secondary mt-1">{r.description}</div>}
              {r.status === "pending" && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => act(r.id, "approve")} className="px-3 py-1.5 rounded-md text-xs font-semibold text-emerald-brand" style={{ background: "var(--emerald-bg)" }}>Approve &amp; Refund</button>
                  <button onClick={() => act(r.id, "reject")} className="px-3 py-1.5 rounded-md text-xs font-semibold text-red-400" style={{ background: "rgba(239,68,68,0.1)" }}>Reject</button>
                </div>
              )}
              {r.status === "approved" && (
                <button onClick={() => act(r.id, "complete")} className="mt-3 px-3 py-1.5 rounded-md text-xs font-semibold text-emerald-brand" style={{ background: "var(--emerald-bg)" }}>Mark Complete</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

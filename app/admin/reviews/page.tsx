"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Star, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/admin/reviews");
    const d = await r.json();
    setReviews(d.reviews || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function act(id: string, action: "approve" | "reject") {
    const r = await fetch(`/api/admin/reviews/${id}`, {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!r.ok) return toast.error("Failed");
    toast.success(action === "approve" ? "Approved" : "Rejected");
    load();
  }

  async function del(id: string) {
    if (!confirm("Delete this review?")) return;
    const r = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    if (!r.ok) return toast.error("Failed");
    toast.success("Deleted");
    load();
  }

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Reviews</h1>
      {loading ? <div className="text-ink-secondary text-sm">Loading…</div> : reviews.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-ink-muted">No reviews yet.</div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <strong>{r.user.fullName}</strong>
                    <span className="text-xs text-ink-muted">@{r.user.username} · {formatDate(r.createdAt)}</span>
                    {r.isVerifiedPurchase && <span className="text-xs text-emerald-brand">✓ Verified</span>}
                  </div>
                  <div className="text-xs text-ink-secondary mb-2">on <strong>{r.product.title}</strong></div>
                  <div className="flex mb-2">
                    {[1,2,3,4,5].map(n => <Star key={n} size={14} fill={n <= r.rating ? "#F59E0B" : "none"} stroke={n <= r.rating ? "#F59E0B" : "currentColor"} />)}
                  </div>
                  {r.title && <div className="font-semibold mb-1">{r.title}</div>}
                  {r.comment && <p className="text-sm text-ink-secondary leading-6">{r.comment}</p>}
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button onClick={() => act(r.id, r.isApproved ? "reject" : "approve")} className={`px-3 py-1 rounded-md text-xs font-semibold ${r.isApproved ? "text-gold-brand" : "text-emerald-brand"}`} style={{ background: r.isApproved ? "var(--gold-bg)" : "var(--emerald-bg)" }}>
                    {r.isApproved ? "Hide" : "Approve"}
                  </button>
                  <button onClick={() => del(r.id)} className="px-3 py-1 rounded-md text-xs font-semibold text-red-400 flex items-center gap-1" style={{ background: "rgba(239,68,68,0.1)" }}>
                    <Trash2 size={11} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

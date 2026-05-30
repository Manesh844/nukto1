"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface Review {
  id: string; rating: number; title?: string | null; comment?: string | null;
  isVerifiedPurchase: boolean; createdAt: string;
  user: { fullName: string; avatarUrl?: string | null };
}

export default function ReviewsBlock({ productId, currentUserId }: { productId: string; currentUserId?: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const r = await fetch(`/api/reviews?productId=${productId}`);
    const d = await r.json();
    setReviews(d.reviews || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, [productId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUserId) return toast.error("Please log in to review");
    setSaving(true);
    try {
      const r = await fetch("/api/reviews", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, rating, title, comment }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("✓ Review posted");
      setShowForm(false); setTitle(""); setComment(""); setRating(5);
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div className="mt-16">
      <div className="flex items-center justify-between mb-5">
        <h2 className="section-title">Customer Reviews ({reviews.length})</h2>
        {currentUserId && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">{showForm ? "Cancel" : "Write a Review"}</button>
        )}
      </div>

      {showForm && (
        <form onSubmit={submit} className="glass rounded-2xl p-5 mb-5 space-y-3">
          <div>
            <label className="label">Rating</label>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(n => (
                <button type="button" key={n} onClick={() => setRating(n)}>
                  <Star size={28} fill={n <= rating ? "#F59E0B" : "none"} stroke={n <= rating ? "#F59E0B" : "currentColor"} />
                </button>
              ))}
            </div>
          </div>
          <div><label className="label">Title (optional)</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} /></div>
          <div><label className="label">Comment</label><textarea className="input min-h-[100px]" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} /></div>
          <button disabled={saving} className="btn-primary">{saving ? "Posting..." : "Post Review"}</button>
        </form>
      )}

      {loading ? (
        <div className="text-ink-secondary text-sm">Loading reviews…</div>
      ) : reviews.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-ink-secondary">No reviews yet. Be the first to share your thoughts!</div>
      ) : (
        <div className="space-y-3">
          {reviews.map(r => (
            <div key={r.id} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full grid place-items-center font-bold" style={{ background: "var(--emerald-bg)", color: "var(--emerald)" }}>
                    {r.user.fullName[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{r.user.fullName}</div>
                    <div className="text-xs text-ink-muted">{formatDate(r.createdAt)} {r.isVerifiedPurchase && <span className="ml-2 text-emerald-brand">✓ Verified purchase</span>}</div>
                  </div>
                </div>
                <div className="flex">
                  {[1,2,3,4,5].map(n => (
                    <Star key={n} size={14} fill={n <= r.rating ? "#F59E0B" : "none"} stroke={n <= r.rating ? "#F59E0B" : "currentColor"} />
                  ))}
                </div>
              </div>
              {r.title && <div className="font-semibold mb-1">{r.title}</div>}
              {r.comment && <p className="text-sm text-ink-secondary leading-6">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

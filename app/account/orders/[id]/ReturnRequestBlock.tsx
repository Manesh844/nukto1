"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

const REASONS = ["Item damaged", "Wrong item received", "Doesn't fit / size issue", "Not as described", "Changed my mind", "Other"];

export default function ReturnRequestBlock({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await fetch("/api/returns", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderId, reason, description }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("✓ Return request submitted");
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="glass rounded-2xl p-5 w-full text-left hover:border-emerald-brand transition flex items-center gap-3">
        <RefreshCw size={18} className="text-gold-brand" />
        <div>
          <div className="font-semibold text-sm">Need to return this order?</div>
          <div className="text-xs text-ink-muted">7-day return window. Click to start a return request.</div>
        </div>
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="glass rounded-2xl p-5">
      <h3 className="font-semibold mb-3 flex items-center gap-2"><RefreshCw size={16} /> Request a Return</h3>
      <div className="space-y-3">
        <div>
          <label className="label">Reason *</label>
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
            {REASONS.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Description (optional)</label>
          <textarea className="input min-h-[80px]" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} />
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button disabled={saving} className="btn-primary">{saving ? "Submitting..." : "Submit Return Request"}</button>
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
      </div>
    </form>
  );
}

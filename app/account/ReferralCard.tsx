"use client";
import { useState } from "react";
import { Copy, Gift, Share2 } from "lucide-react";
import { toast } from "sonner";
import { formatPKR } from "@/lib/utils";

export default function ReferralCard({ code, referrals, earnings }: { code: string; referrals: number; earnings: number }) {
  const [link, setLink] = useState("");

  if (!link && typeof window !== "undefined") {
    setLink(`${window.location.origin}/signup?ref=${code}`);
  }

  function copy(text: string, label: string) {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  }

  function share() {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: "Nukta.Shop", text: "Join Nukta.Shop and get free delivery nationwide!", url: link });
    } else {
      copy(link, "Link");
    }
  }

  return (
    <div className="glass rounded-2xl p-6 bg-gradient-to-br from-gold-brand/15 to-emerald-brand/5 border border-gold-brand/30">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 rounded-xl bg-gold-brand/15 text-gold-brand grid place-items-center">
          <Gift size={22} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-lg font-bold">Refer &amp; Earn 5%</h3>
              <p className="text-sm text-ink-secondary">Share your code. When friends shop, you earn 5% in Nukta Coins.</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-ink-secondary">Earnings</div>
              <div className="text-xl font-bold text-gold-brand">{formatPKR(earnings)}</div>
              <div className="text-xs text-ink-muted">{referrals} referral{referrals !== 1 && "s"}</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-[1fr_auto_auto] gap-2 mt-4">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/30 border border-white/10 min-w-0">
              <span className="text-xs text-ink-muted shrink-0">Code:</span>
              <span className="font-mono font-bold text-gold-brand truncate">{code}</span>
            </div>
            <button onClick={() => copy(code, "Code")} className="btn-ghost text-xs"><Copy size={13} /> Copy code</button>
            <button onClick={share} className="btn-gold text-xs"><Share2 size={13} /> Share link</button>
          </div>
        </div>
      </div>
    </div>
  );
}

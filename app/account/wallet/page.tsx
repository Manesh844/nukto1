import { redirect } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import { Transactions } from "@/lib/mock-db";
import WalletActions from "./WalletActions";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function WalletPage() {
  const u = getCurrentUser();
  if (!u) redirect("/login?redirect=/account/wallet");
  const txs = Transactions.list({ userId: u.id });

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <h1 className="section-title mb-6">Nukta Wallet</h1>

        <div className="grid md:grid-cols-[1.4fr_1fr] gap-5 mb-8">
          <div className="rounded-3xl p-7 relative overflow-hidden border border-emerald-brand/30 bg-gradient-to-br from-emerald-brand/20 to-gold-brand/10">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold-brand/20 blur-3xl" />
            <div className="relative">
              <div className="text-sm text-ink-secondary">Available Balance</div>
              <div className="text-5xl font-extrabold mt-1">{u.walletBalance.toFixed(0)} <span className="text-2xl">🪙</span></div>
              <div className="text-sm text-ink-secondary mt-1">= {formatPKR(u.walletBalance)}</div>
              <div className="mt-3 text-xs eyebrow">1 Nukta Coin = 1 PKR</div>
            </div>
          </div>
          <WalletActions />
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Transaction History</h3>
          {txs.length === 0 ? (
            <p className="text-sm text-ink-secondary">No transactions yet. Top up your wallet to get started.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-ink-muted text-xs uppercase tracking-wider">
                  <tr><th className="py-2">Date</th><th>Type</th><th>Method</th><th>Amount</th><th>Status</th><th>Reference</th></tr>
                </thead>
                <tbody>
                  {txs.map(t => (
                    <tr key={t.id} className="border-t border-white/5">
                      <td className="py-3">{formatDate(t.createdAt)}</td>
                      <td className="capitalize">{t.type}</td>
                      <td className="capitalize">{t.method || "—"}</td>
                      <td className={`font-semibold ${t.type === "withdrawal" || t.type === "purchase" ? "text-red-300" : "text-emerald-brand"}`}>
                        {t.type === "withdrawal" || t.type === "purchase" ? "−" : "+"}{formatPKR(t.amount)}
                      </td>
                      <td>
                        <span className={`px-2 py-0.5 rounded-md text-xs ${t.status === "approved" ? "bg-emerald-brand/15 text-emerald-brand" : t.status === "rejected" ? "bg-red-500/15 text-red-300" : "bg-gold-brand/15 text-gold-brand"}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="text-xs text-ink-muted font-mono">{t.transactionRef || t.id.slice(0,10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}

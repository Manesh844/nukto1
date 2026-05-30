import { redirect } from "next/navigation";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatPKR, formatDate } from "@/lib/utils";
import { Package, Wallet, Settings, Heart } from "lucide-react";
import ReferralCard from "./ReferralCard";

export const dynamic = "force-dynamic";

export default async function AccountHome() {
  const u = await getCurrentUser();
  if (!u) redirect("/login?redirect=/account");

  const [orders, txs, refsCount] = await Promise.all([
    prisma.order.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.transaction.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.user.count({ where: { referredById: u.id } }),
  ]);

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <div className="flex items-center gap-4 mb-8">
          <div className="h-14 w-14 rounded-full grid place-items-center text-xl font-bold" style={{ background: "var(--emerald-bg)", color: "var(--emerald)" }}>{u.fullName.slice(0, 1)}</div>
          <div>
            <h1 className="text-2xl font-bold">Hello, {u.fullName}</h1>
            <p className="text-ink-secondary text-sm">@{u.username} · {u.city}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Stat label="Nukta Wallet" value={`${u.walletBalance.toFixed(0)} 🪙`} sub={formatPKR(u.walletBalance)} accent="emerald" href="/account/wallet" I={Wallet} />
          <Stat label="Total Orders" value={orders.length.toString()} sub="View all orders" accent="gold" href="/account/orders" I={Package} />
          <Stat label="Wishlist" value="Saved items" sub="View list" href="/account/wishlist" I={Heart} />
          <Stat label="Profile" value="Settings" sub="Edit your details" href="/account/settings" I={Settings} />
        </div>

        <ReferralCard code={u.referralCode} referrals={refsCount} earnings={u.affiliateEarnings} />

        <div className="grid lg:grid-cols-2 gap-4 mt-6">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Recent Orders</h3><Link href="/account/orders" className="text-xs text-emerald-brand">View all</Link></div>
            {orders.length === 0 ? <p className="text-sm text-ink-secondary">No orders yet.</p> : (
              <ul className="space-y-2 text-sm">
                {orders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/account/orders/${o.id}`} className="flex justify-between border-b border-white/5 pb-2 hover:text-emerald-brand">
                      <span className="font-mono text-xs">{o.orderNumber}</span>
                      <span className="capitalize text-ink-secondary">{o.orderStatus}</span>
                      <span className="font-semibold">{formatPKR(o.totalAmount)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Recent Transactions</h3><Link href="/account/wallet" className="text-xs text-emerald-brand">View wallet</Link></div>
            {txs.length === 0 ? <p className="text-sm text-ink-secondary">No transactions yet.</p> : (
              <ul className="space-y-2 text-sm">
                {txs.map((t) => (
                  <li key={t.id} className="flex justify-between border-b border-white/5 pb-2 last:border-0">
                    <span className="capitalize">{t.type}</span>
                    <span className="text-ink-secondary text-xs">{formatDate(t.createdAt.toISOString())}</span>
                    <span className={`font-semibold ${t.type === "withdrawal" || t.type === "purchase" ? "text-red-400" : "text-emerald-brand"}`}>
                      {t.type === "withdrawal" || t.type === "purchase" ? "−" : "+"}{formatPKR(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

function Stat({ label, value, sub, href, I }: any) {
  return (
    <Link href={href} className="glass rounded-2xl p-5 hover:-translate-y-0.5 transition">
      <div className="flex items-center justify-between mb-2"><div className="text-sm text-ink-secondary">{label}</div><I size={18} className="text-emerald-brand" /></div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-ink-muted mt-1">{sub}</div>
    </Link>
  );
}

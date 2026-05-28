import Link from "next/link";
import { redirect } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import { Orders } from "@/lib/mock-db";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"] as const;

export default function OrdersPage() {
  const u = getCurrentUser();
  if (!u) redirect("/login?redirect=/account/orders");
  const orders = Orders.list({ userId: u.id });

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <h1 className="section-title mb-6">Your Orders</h1>

        {orders.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="text-ink-secondary">You haven't placed any orders yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => {
              const stepIdx = STATUS_STEPS.indexOf(o.orderStatus as any);
              return (
                <Link href={`/account/orders/${o.id}`} key={o.id} className="block glass rounded-2xl p-5 hover:border-emerald-brand/40 transition">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <div className="font-mono text-sm text-emerald-brand">{o.id}</div>
                      <div className="text-xs text-ink-muted">{formatDate(o.createdAt)} · {o.items.length} item{o.items.length > 1 ? "s" : ""}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">{formatPKR(o.totalAmount)}</div>
                      <div className="text-xs text-ink-secondary capitalize">{o.paymentMethod.replace("_", " ")} · {o.paymentStatus}</div>
                    </div>
                  </div>

                  {o.orderStatus !== "cancelled" ? (
                    <div className="flex items-center gap-1">
                      {STATUS_STEPS.map((s, i) => (
                        <div key={s} className="flex-1">
                          <div className={`h-1.5 rounded-full ${i <= stepIdx ? "bg-emerald-brand" : "bg-white/10"}`} />
                          <div className={`text-[11px] mt-1 capitalize ${i <= stepIdx ? "text-emerald-brand font-semibold" : "text-ink-muted"}`}>{s}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-red-400">Cancelled</div>
                  )}

                  <div className="mt-4 text-xs text-ink-secondary">📍 {o.deliveryAddress}, {o.deliveryCity}, {o.deliveryProvince}</div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </SiteShell>
  );
}

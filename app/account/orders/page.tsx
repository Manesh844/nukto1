import Link from "next/link";
import { redirect } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"] as const;

export default async function OrdersPage() {
  const u = await getCurrentUser();
  if (!u) redirect("/login?redirect=/account/orders");
  const orders = await prisma.order.findMany({
    where: { userId: u.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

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
                <Link href={`/account/orders/${o.id}`} key={o.id} className="block glass rounded-2xl p-5 hover:-translate-y-0.5 transition">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <div className="font-mono text-sm text-emerald-brand">{o.orderNumber}</div>
                      <div className="text-xs text-ink-muted">{formatDate(o.createdAt.toISOString())} · {o.items.length} item{o.items.length > 1 ? "s" : ""}</div>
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
                          <div className={`h-1.5 rounded-full ${i <= stepIdx ? "bg-emerald-brand" : ""}`} style={i > stepIdx ? { background: "var(--border)" } : {}} />
                          <div className={`text-[11px] mt-1 capitalize ${i <= stepIdx ? "text-emerald-brand font-semibold" : "text-ink-muted"}`}>{s}</div>
                        </div>
                      ))}
                    </div>
                  ) : <div className="text-sm text-red-400">Cancelled</div>}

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

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import Invoice from "@/components/orders/Invoice";
import { getCurrentUser } from "@/lib/auth";
import { Orders, Products } from "@/lib/mock-db";

export const dynamic = "force-dynamic";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"] as const;

export default function UserOrderDetail({ params }: { params: { id: string } }) {
  const u = getCurrentUser();
  if (!u) redirect(`/login?redirect=/account/orders/${params.id}`);
  const order = Orders.get(params.id);
  if (!order || order.userId !== u.id) notFound();

  const titles: Record<string, string> = {};
  order.items.forEach((it) => {
    const p = Products.get(it.productId);
    if (p) titles[it.productId] = p.title;
  });

  const stepIdx = STATUS_STEPS.indexOf(order.orderStatus as any);

  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/account/orders" className="text-xs text-emerald-brand hover:underline">← Back to orders</Link>
        <h1 className="section-title mt-2 mb-6">Order Details</h1>

        {order.orderStatus !== "cancelled" && (
          <div className="glass rounded-2xl p-5 mb-5">
            <h3 className="text-sm font-semibold mb-3">Order Status</h3>
            <div className="flex items-center gap-1">
              {STATUS_STEPS.map((s, i) => (
                <div key={s} className="flex-1">
                  <div className={`h-1.5 rounded-full ${i <= stepIdx ? "bg-emerald-brand" : "bg-white/10"}`} />
                  <div className={`text-[11px] mt-1 capitalize ${i <= stepIdx ? "text-emerald-brand font-semibold" : "text-ink-muted"}`}>{s}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <Invoice order={order} customerName={u.fullName} customerEmail={u.email} itemTitles={titles} />
      </section>
    </SiteShell>
  );
}

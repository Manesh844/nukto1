import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import ReturnRequestBlock from "./ReturnRequestBlock";
import { formatPKR, formatDate } from "@/lib/utils";
import { Printer, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"] as const;

export default async function UserOrderDetail({ params }: { params: { id: string } }) {
  const u = await getCurrentUser();
  if (!u) redirect(`/login?redirect=/account/orders/${params.id}`);
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, returnRequest: true },
  });
  if (!order || order.userId !== u.id) notFound();

  const stepIdx = STATUS_STEPS.indexOf(order.orderStatus as any);
  const canReturn = order.orderStatus === "delivered" && order.deliveredAt
    && Date.now() - order.deliveredAt.getTime() < 7 * 86400_000;

  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/account/orders" className="text-xs text-emerald-brand hover:underline">← Back to orders</Link>
        <div className="flex items-center justify-between mt-2 mb-2">
          <h1 className="section-title">Order Details</h1>
          <div className="flex gap-2">
            <a href={`/api/orders/${order.id}/invoice`} target="_blank" className="btn-ghost text-xs"><FileText size={13} /> Invoice</a>
          </div>
        </div>
        <p className="text-sm font-mono text-emerald-brand mb-6">{order.orderNumber}</p>

        {order.orderStatus !== "cancelled" && (
          <div className="glass rounded-2xl p-5 mb-5">
            <h3 className="text-sm font-semibold mb-3">Order Status</h3>
            <div className="flex items-center gap-1">
              {STATUS_STEPS.map((s, i) => (
                <div key={s} className="flex-1">
                  <div className={`h-1.5 rounded-full ${i <= stepIdx ? "bg-emerald-brand" : ""}`} style={i > stepIdx ? { background: "var(--border)" } : {}} />
                  <div className={`text-[11px] mt-1 capitalize ${i <= stepIdx ? "text-emerald-brand font-semibold" : "text-ink-muted"}`}>{s}</div>
                </div>
              ))}
            </div>
            {order.trackingNumber && (
              <div className="mt-3 text-sm">
                Tracking: <strong className="font-mono">{order.trackingNumber}</strong>
                {order.trackingUrl && <a href={order.trackingUrl} target="_blank" className="text-emerald-brand ml-2 hover:underline">Track →</a>}
              </div>
            )}
          </div>
        )}

        <div className="glass rounded-2xl p-5 mb-5">
          <h3 className="font-semibold mb-3">Items</h3>
          <ul className="space-y-2">
            {order.items.map(it => (
              <li key={it.id} className="flex justify-between text-sm py-2 border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                <span>{it.emoji} {it.productName} × {it.quantity}</span>
                <span className="font-semibold">{formatPKR(it.price * it.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 pt-3 border-t flex justify-between font-bold" style={{ borderColor: "var(--border)" }}>
            <span>Total</span><span className="text-emerald-brand">{formatPKR(order.totalAmount)}</span>
          </div>
        </div>

        <div className="glass rounded-2xl p-5 mb-5 text-sm">
          <h3 className="font-semibold mb-3">Delivery</h3>
          <div>{order.deliveryName} · {order.deliveryPhone}</div>
          <div className="text-ink-secondary">{order.deliveryAddress}, {order.deliveryCity}, {order.deliveryProvince}</div>
          <div className="mt-3 pt-3 border-t text-xs text-ink-muted" style={{ borderColor: "var(--border)" }}>
            Placed: {formatDate(order.createdAt.toISOString())} · {order.paymentMethod.replace("_", " ")} · {order.paymentStatus}
          </div>
        </div>

        {canReturn && !order.returnRequest && (
          <ReturnRequestBlock orderId={order.id} />
        )}

        {order.returnRequest && (
          <div className="glass rounded-2xl p-5 mt-5">
            <h3 className="font-semibold mb-2">Return Request</h3>
            <div className="text-sm">Status: <strong className="capitalize">{order.returnRequest.status}</strong></div>
            <div className="text-sm">Reason: {order.returnRequest.reason}</div>
            {order.returnRequest.adminNotes && <div className="text-xs text-ink-secondary mt-1">Note from admin: {order.returnRequest.adminNotes}</div>}
          </div>
        )}
      </section>
    </SiteShell>
  );
}

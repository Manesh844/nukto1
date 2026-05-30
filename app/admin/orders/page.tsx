import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusColor = (s: string) =>
  ({
    pending:    "var(--gold-bg)",
    processing: "rgba(59,130,246,0.15)",
    shipped:    "rgba(139,92,246,0.15)",
    delivered:  "var(--emerald-bg)",
    cancelled:  "rgba(239,68,68,0.15)",
  } as any)[s] || "var(--bg-elev)";

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { fullName: true, email: true, username: true } }, items: true },
  });

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Orders</h1>
      <p className="text-sm text-ink-secondary mb-6">{orders.length} order{orders.length !== 1 && "s"}</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: "var(--bg-elev)" }} className="text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-ink-muted">No orders yet.</td></tr>
              ) : orders.map((o) => (
                <tr key={o.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                  <td className="px-4 py-3 font-mono text-xs">{o.orderNumber}</td>
                  <td className="px-4 py-3"><div className="font-semibold">{o.user?.fullName || "—"}</div><div className="text-xs text-ink-muted">{o.user?.email}</div></td>
                  <td className="px-4 py-3">{o.items.length}</td>
                  <td className="px-4 py-3 font-bold">{formatPKR(o.totalAmount)}</td>
                  <td className="px-4 py-3"><span className="capitalize text-xs">{o.paymentMethod.replace("_", " ")}</span><div className="text-xs text-ink-muted">{o.paymentStatus}</div></td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-md text-xs capitalize" style={{ background: statusColor(o.orderStatus) }}>{o.orderStatus}</span></td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(o.createdAt.toISOString())}</td>
                  <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="text-xs font-semibold text-emerald-brand hover:underline">Manage →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

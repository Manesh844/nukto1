import Link from "next/link";
import { Orders, Users } from "@/lib/mock-db";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusColor = (s: string) =>
  ({
    pending:    "bg-gold-brand/15 text-gold-brand",
    processing: "bg-blue-500/15 text-blue-300",
    shipped:    "bg-purple-500/15 text-purple-300",
    delivered:  "bg-emerald-brand/15 text-emerald-brand",
    cancelled:  "bg-red-500/15 text-red-300",
  } as any)[s] || "bg-white/10 text-ink-secondary";

export default function AdminOrders() {
  const orders = Orders.list();
  const userById = new Map(Users.list().map((u) => [u.id, u]));

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Orders</h1>
      <p className="text-sm text-ink-secondary mb-6">{orders.length} order{orders.length !== 1 && "s"} · click any row to manage</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase text-ink-muted text-left">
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
              ) : orders.map((o) => {
                const u = userById.get(o.userId);
                return (
                  <tr key={o.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-xs">{o.id}</td>
                    <td className="px-4 py-3"><div className="font-semibold">{u?.fullName || "—"}</div><div className="text-xs text-ink-muted">{u?.email}</div></td>
                    <td className="px-4 py-3">{o.items.length}</td>
                    <td className="px-4 py-3 font-bold">{formatPKR(o.totalAmount)}</td>
                    <td className="px-4 py-3"><span className="capitalize text-xs">{o.paymentMethod.replace("_", " ")}</span><div className="text-xs text-ink-muted">{o.paymentStatus}</div></td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-md text-xs capitalize ${statusColor(o.orderStatus)}`}>{o.orderStatus}</span></td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="text-xs font-semibold text-emerald-brand hover:underline">Manage →</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

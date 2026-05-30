import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDelivery() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { username: true, fullName: true } } },
  });

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Delivery</h1>
      <p className="text-sm text-ink-secondary mb-6">Manage all order deliveries</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: "var(--bg-elev)" }} className="text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3">Delivery Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-muted">No deliveries yet.</td></tr>
              ) : orders.map((o) => (
                <tr key={o.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                  <td className="px-4 py-3 font-mono text-xs">{o.orderNumber}</td>
                  <td className="px-4 py-3"><div className="font-semibold">{o.deliveryName}</div><div className="text-xs text-ink-muted">@{o.user?.username}</div></td>
                  <td className="px-4 py-3"><a href={`tel:${o.deliveryPhone}`} className="text-emerald-brand">{o.deliveryPhone}</a></td>
                  <td className="px-4 py-3 text-xs max-w-xs">{o.deliveryAddress}<div className="text-ink-muted">{o.deliveryCity}, {o.deliveryProvince} {o.postalCode || ""}</div></td>
                  <td className="px-4 py-3"><span className="capitalize text-xs px-2 py-0.5 rounded-md" style={{ background: "var(--bg-elev)" }}>{o.deliveryStatus.replace("_", " ")}</span></td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(o.createdAt.toISOString())}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

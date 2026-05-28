import { Orders, Users } from "@/lib/mock-db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminDelivery() {
  const orders = Orders.list();
  const userById = new Map(Users.list().map(u => [u.id, u]));

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Delivery</h1>
      <p className="text-sm text-ink-secondary mb-6">Manage all order deliveries</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase text-ink-muted text-left">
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
              ) : orders.map(o => {
                const u = userById.get(o.userId);
                return (
                  <tr key={o.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-xs">{o.id}</td>
                    <td className="px-4 py-3"><div className="font-semibold">{o.deliveryName}</div><div className="text-xs text-ink-muted">@{u?.username}</div></td>
                    <td className="px-4 py-3"><a href={`tel:${o.deliveryPhone}`} className="text-emerald-brand">{o.deliveryPhone}</a></td>
                    <td className="px-4 py-3 text-xs max-w-xs">{o.deliveryAddress}<div className="text-ink-muted">{o.deliveryCity}, {o.deliveryProvince} {o.postalCode || ""}</div></td>
                    <td className="px-4 py-3"><span className="capitalize text-xs px-2 py-0.5 rounded-md bg-white/10">{o.deliveryStatus.replace("_"," ")}</span></td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(o.createdAt)}</td>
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

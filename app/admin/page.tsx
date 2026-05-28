import StatCard from "@/components/admin/StatCard";
import { RevenueLine, OrdersBar, TopProductsBar, PieDonut } from "@/components/admin/Charts";
import { Users, Products, Orders, Transactions } from "@/lib/mock-db";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminDashboard() {
  // Reuse the API logic inline
  const users = Users.list();
  const products = Products.list();
  const orders = Orders.list();
  const txs = Transactions.list();

  const today = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter(o => o.createdAt.startsWith(today));
  const revenue = orders.filter(o => o.paymentStatus === "verified").reduce((s, o) => s + o.totalAmount, 0);
  const todayRevenue = todayOrders.reduce((s, o) => s + o.totalAmount, 0);

  const days = Array.from({ length: 30 }, (_, idx) => {
    const i = 29 - idx;
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = orders.filter(o => o.createdAt.startsWith(key));
    return { date: key.slice(5), orders: dayOrders.length, revenue: dayOrders.reduce((s, o) => s + o.totalAmount, 0) };
  });

  const cityCount: Record<string, number> = {};
  users.forEach(u => { cityCount[u.city] = (cityCount[u.city] || 0) + 1; });
  const byCity = Object.entries(cityCount).map(([name, value]) => ({ name, value }));

  const pmCount: Record<string, number> = {};
  orders.forEach(o => { pmCount[o.paymentMethod] = (pmCount[o.paymentMethod] || 0) + 1; });
  const byMethod = Object.entries(pmCount).map(([name, value]) => ({ name: name.replace("_"," "), value }));

  const topMap: Record<string, { title: string; sold: number }> = {};
  orders.forEach(o => o.items.forEach(it => {
    const p = Products.get(it.productId);
    if (!p) return;
    if (!topMap[it.productId]) topMap[it.productId] = { title: p.title, sold: 0 };
    topMap[it.productId].sold += it.quantity;
  }));
  const topProducts = Object.values(topMap).sort((a, b) => b.sold - a.sold).slice(0, 10);

  const ordersByStatus = {
    pending:    orders.filter(o => o.orderStatus === "pending").length,
    processing: orders.filter(o => o.orderStatus === "processing").length,
    shipped:    orders.filter(o => o.orderStatus === "shipped").length,
    delivered:  orders.filter(o => o.orderStatus === "delivered").length,
    cancelled:  orders.filter(o => o.orderStatus === "cancelled").length,
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        <p className="text-sm text-ink-secondary">Overview of your store today.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <StatCard label="Total Revenue"  value={formatPKR(revenue)}        sub="Verified orders" accent="emerald" />
        <StatCard label="Total Orders"   value={orders.length}              sub={`${ordersByStatus.pending} pending · ${ordersByStatus.delivered} delivered`} accent="gold" />
        <StatCard label="Total Users"    value={users.length}               sub="Registered" />
        <StatCard label="Total Products" value={products.length}            sub="Active listings" />
        <StatCard label="Today's Orders" value={todayOrders.length}         sub={today} accent="emerald" />
        <StatCard label="Today's Revenue" value={formatPKR(todayRevenue)}   sub={today} accent="gold" />
        <StatCard label="Avg Order Value" value={formatPKR(orders.length ? Math.round(revenue / orders.length) : 0)} />
        <StatCard label="Wallet Total"    value={`${users.reduce((s, u) => s + u.walletBalance, 0).toFixed(0)} 🪙`} sub="All user balances" accent="emerald" />
        <StatCard label="Pending Deposits"    value={txs.filter(t => t.type === "deposit"   && t.status === "pending").length} sub="Awaiting verification" accent="red" />
        <StatCard label="Pending Withdrawals" value={txs.filter(t => t.type === "withdrawal" && t.status === "pending").length} sub="Awaiting approval" accent="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-3">Revenue (Last 30 Days)</h3>
          <RevenueLine data={days} />
        </div>
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-3">Orders (Last 30 Days)</h3>
          <OrdersBar data={days} />
        </div>
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-3">Top Selling Products</h3>
          <TopProductsBar data={topProducts} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold mb-3">Users by City</h3>
            <PieDonut data={byCity} />
          </div>
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold mb-3">Payment Methods</h3>
            <PieDonut data={byMethod} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-4">
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-3">Recent Orders</h3>
          {orders.length === 0 ? <p className="text-sm text-ink-muted">No orders yet.</p> : (
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-ink-muted text-left"><tr><th className="py-2">Order</th><th>Status</th><th>Amount</th><th>Date</th></tr></thead>
              <tbody>{orders.slice(0,10).map(o => (
                <tr key={o.id} className="border-t border-white/5">
                  <td className="py-2.5 font-mono text-xs">{o.id}</td>
                  <td className="capitalize">{o.orderStatus}</td>
                  <td className="font-semibold">{formatPKR(o.totalAmount)}</td>
                  <td className="text-ink-muted text-xs">{formatDate(o.createdAt)}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </div>
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-3">New Users</h3>
          {users.length === 0 ? <p className="text-sm text-ink-muted">No users yet.</p> : (
            <ul className="space-y-2 text-sm">
              {users.slice(-5).reverse().map(u => (
                <li key={u.id} className="flex justify-between border-b border-white/5 pb-2 last:border-0">
                  <span>{u.fullName}</span>
                  <span className="text-ink-muted text-xs">{u.city}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

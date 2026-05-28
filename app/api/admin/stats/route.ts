import { NextResponse } from "next/server";
import { Users, Products, Orders, Transactions } from "@/lib/mock-db";
import { isAdminAuthed } from "@/lib/auth";

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const users = Users.list();
  const products = Products.list();
  const orders = Orders.list();
  const txs = Transactions.list();

  const today = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter(o => o.createdAt.startsWith(today));
  const revenue = orders.filter(o => o.paymentStatus === "verified").reduce((s, o) => s + o.totalAmount, 0);
  const todayRevenue = todayOrders.reduce((s, o) => s + o.totalAmount, 0);

  // 30-day series
  const days: { date: string; orders: number; revenue: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = orders.filter(o => o.createdAt.startsWith(key));
    days.push({ date: key.slice(5), orders: dayOrders.length, revenue: dayOrders.reduce((s, o) => s + o.totalAmount, 0) });
  }

  // Users by city
  const cityCount: Record<string, number> = {};
  users.forEach(u => { cityCount[u.city] = (cityCount[u.city] || 0) + 1; });
  const byCity = Object.entries(cityCount).map(([name, value]) => ({ name, value }));

  // Payment methods
  const pmCount: Record<string, number> = {};
  orders.forEach(o => { pmCount[o.paymentMethod] = (pmCount[o.paymentMethod] || 0) + 1; });
  const byMethod = Object.entries(pmCount).map(([name, value]) => ({ name, value }));

  // Top products
  const topMap: Record<string, { title: string; sold: number }> = {};
  orders.forEach(o => o.items.forEach(it => {
    const p = Products.get(it.productId);
    if (!p) return;
    if (!topMap[it.productId]) topMap[it.productId] = { title: p.title, sold: 0 };
    topMap[it.productId].sold += it.quantity;
  }));
  const topProducts = Object.values(topMap).sort((a, b) => b.sold - a.sold).slice(0, 10);

  return NextResponse.json({
    totals: {
      revenue,
      orders: orders.length,
      ordersByStatus: {
        pending:    orders.filter(o => o.orderStatus === "pending").length,
        processing: orders.filter(o => o.orderStatus === "processing").length,
        shipped:    orders.filter(o => o.orderStatus === "shipped").length,
        delivered:  orders.filter(o => o.orderStatus === "delivered").length,
        cancelled:  orders.filter(o => o.orderStatus === "cancelled").length,
      },
      users: users.length,
      products: products.length,
      todayOrders: todayOrders.length,
      todayRevenue,
      avgOrderValue: orders.length ? Math.round(revenue / orders.length) : 0,
      walletTotal: users.reduce((s, u) => s + u.walletBalance, 0),
      pendingDeposits:    txs.filter(t => t.type === "deposit" && t.status === "pending").length,
      pendingWithdrawals: txs.filter(t => t.type === "withdrawal" && t.status === "pending").length,
    },
    series: { days, byCity, byMethod, topProducts },
    recentOrders: orders.slice(0, 10),
    recentUsers: users.slice(-5).reverse(),
  });
}

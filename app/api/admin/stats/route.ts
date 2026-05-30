import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [users, products, orders, txs] = await Promise.all([
    prisma.user.findMany({ select: { id: true, fullName: true, city: true, walletBalance: true, createdAt: true } }),
    prisma.product.count(),
    prisma.order.findMany(),
    prisma.transaction.findMany(),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => o.createdAt.toISOString().startsWith(today));
  const revenue = orders.filter((o) => o.paymentStatus === "verified").reduce((s, o) => s + o.totalAmount, 0);
  const todayRevenue = todayOrders.reduce((s, o) => s + o.totalAmount, 0);

  // 30-day series
  const days: { date: string; orders: number; revenue: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = orders.filter((o) => o.createdAt.toISOString().startsWith(key));
    days.push({ date: key.slice(5), orders: dayOrders.length, revenue: dayOrders.reduce((s, o) => s + o.totalAmount, 0) });
  }

  const cityCount: Record<string, number> = {};
  users.forEach((u) => { cityCount[u.city || "Unknown"] = (cityCount[u.city || "Unknown"] || 0) + 1; });
  const byCity = Object.entries(cityCount).map(([name, value]) => ({ name, value }));

  const pmCount: Record<string, number> = {};
  orders.forEach((o) => { pmCount[o.paymentMethod] = (pmCount[o.paymentMethod] || 0) + 1; });
  const byMethod = Object.entries(pmCount).map(([name, value]) => ({ name: name.replace("_", " "), value }));

  return NextResponse.json({
    totals: {
      revenue,
      orders: orders.length,
      ordersByStatus: {
        pending:    orders.filter((o) => o.orderStatus === "pending").length,
        processing: orders.filter((o) => o.orderStatus === "processing").length,
        shipped:    orders.filter((o) => o.orderStatus === "shipped").length,
        delivered:  orders.filter((o) => o.orderStatus === "delivered").length,
        cancelled:  orders.filter((o) => o.orderStatus === "cancelled").length,
      },
      users: users.length,
      products,
      todayOrders: todayOrders.length,
      todayRevenue,
      avgOrderValue: orders.length ? Math.round(revenue / orders.length) : 0,
      walletTotal: users.reduce((s, u) => s + u.walletBalance, 0),
      pendingDeposits:    txs.filter((t) => t.type === "deposit"   && t.status === "pending").length,
      pendingWithdrawals: txs.filter((t) => t.type === "withdrawal" && t.status === "pending").length,
    },
    series: { days, byCity, byMethod },
  });
}

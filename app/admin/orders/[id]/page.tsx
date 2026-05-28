import { notFound } from "next/navigation";
import Link from "next/link";
import Invoice from "@/components/orders/Invoice";
import OrderActions from "./OrderActions";
import { Orders, Users, Products } from "@/lib/mock-db";

export const dynamic = "force-dynamic";

export default function AdminOrderDetail({ params }: { params: { id: string } }) {
  const order = Orders.get(params.id);
  if (!order) notFound();
  const user = Users.get(order.userId);

  const titles: Record<string, string> = {};
  order.items.forEach((it) => {
    const p = Products.get(it.productId);
    if (p) titles[it.productId] = p.title;
  });

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      <Link href="/admin/orders" className="text-xs text-emerald-brand hover:underline">← Back to orders</Link>
      <h1 className="text-2xl md:text-3xl font-bold mt-2 mb-1">Order {order.id}</h1>
      <p className="text-sm text-ink-secondary mb-6">Customer: {user?.fullName || "—"} · @{user?.username}</p>

      <div className="grid lg:grid-cols-[1fr_280px] gap-5">
        <Invoice order={order} customerName={user?.fullName} customerEmail={user?.email} itemTitles={titles} />
        <OrderActions order={order} />
      </div>
    </div>
  );
}

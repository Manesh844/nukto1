import { notFound } from "next/navigation";
import Link from "next/link";
import Invoice from "@/components/orders/Invoice";
import OrderActions from "./OrderActions";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { user: true, items: true },
  });
  if (!order) notFound();

  const titles: Record<string, string> = {};
  order.items.forEach((it) => { titles[it.productId] = it.productName; });

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      <Link href="/admin/orders" className="text-xs text-emerald-brand hover:underline">← Back to orders</Link>
      <h1 className="text-2xl md:text-3xl font-bold mt-2 mb-1">Order {order.orderNumber}</h1>
      <p className="text-sm text-ink-secondary mb-6">Customer: {order.user?.fullName || "—"} · @{order.user?.username}</p>

      <div className="grid lg:grid-cols-[1fr_280px] gap-5">
        <Invoice order={order as any} customerName={order.user?.fullName} customerEmail={order.user?.email} itemTitles={titles} />
        <OrderActions order={order as any} />
      </div>
    </div>
  );
}

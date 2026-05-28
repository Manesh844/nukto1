"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Order } from "@/lib/types";

const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
const PAY_STATUSES = ["pending", "verified", "failed"];
const DELIVERY_STATUSES = ["pending", "dispatched", "in_transit", "delivered"];

export default function OrderActions({ order }: { order: Order }) {
  const router = useRouter();
  const [orderStatus, setOrderStatus] = useState(order.orderStatus);
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus);
  const [deliveryStatus, setDeliveryStatus] = useState(order.deliveryStatus);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const r = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderStatus, paymentStatus, deliveryStatus }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("Order updated");
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <aside className="glass rounded-2xl p-5 h-fit sticky top-4 print:hidden">
      <h3 className="font-semibold mb-4">Manage Order</h3>

      <label className="label">Order Status</label>
      <select className="input mb-3" value={orderStatus} onChange={(e) => setOrderStatus(e.target.value as any)}>
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      <label className="label">Payment Status</label>
      <select className="input mb-3" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as any)}>
        {PAY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      <label className="label">Delivery Status</label>
      <select className="input mb-4" value={deliveryStatus} onChange={(e) => setDeliveryStatus(e.target.value as any)}>
        {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
      </select>

      <button onClick={save} disabled={saving} className="btn-primary w-full mb-3">
        {saving ? "Saving..." : "Save changes"}
      </button>

      <div className="border-t border-white/10 pt-3 text-xs text-ink-muted space-y-1">
        <div>📞 <a href={`tel:${order.deliveryPhone}`} className="text-emerald-brand">{order.deliveryPhone}</a></div>
        <div>💳 {order.paymentMethod.replace("_", " ")}</div>
        {order.transactionId && <div>🔖 Txn: <span className="font-mono">{order.transactionId}</span></div>}
        {order.paymentProofUrl && (
          <a href={order.paymentProofUrl} target="_blank" className="text-emerald-brand underline">View payment proof</a>
        )}
      </div>
    </aside>
  );
}

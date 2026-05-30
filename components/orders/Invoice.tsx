"use client";
import { Printer } from "lucide-react";
import { formatPKR, formatDate } from "@/lib/utils";

interface InvoiceOrder {
  id: string;
  orderNumber?: string;
  createdAt: Date | string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  deliveryName: string;
  deliveryPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryProvince: string;
  postalCode?: string | null;
  items: Array<{
    id: string;
    productId: string;
    productName?: string;
    quantity: number;
    price: number;
  }>;
}

interface Props {
  order: InvoiceOrder;
  customerName?: string;
  customerEmail?: string;
  itemTitles?: Record<string, string>;
}

export default function Invoice({ order, customerName, customerEmail, itemTitles = {} }: Props) {
  const created = typeof order.createdAt === "string" ? order.createdAt : order.createdAt.toISOString();

  return (
    <div>
      <div className="flex justify-end mb-3 print:hidden">
        <button onClick={() => window.print()} className="btn-primary inline-flex items-center gap-2">
          <Printer size={16} /> Print / Save PDF
        </button>
      </div>

      <div id="invoice" className="bg-white text-gray-900 rounded-2xl p-8 print:rounded-none print:p-6 print:shadow-none shadow-2xl">
        <style jsx>{`
          @media print {
            @page { size: A4; margin: 14mm; }
            :global(body) { background: white !important; }
            :global(header), :global(footer), :global(.print\\:hidden) { display: none !important; }
          }
        `}</style>

        <div className="flex items-start justify-between mb-6 pb-4 border-b">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-2xl">nukta</span>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 mt-2" />
            </div>
            <p className="text-xs text-gray-500 mt-1">Har Click Ka Nukta · nukta.shop</p>
            <p className="text-xs text-gray-500">WhatsApp: 0342-0286170</p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-bold">INVOICE</h1>
            <p className="text-xs text-gray-500 mt-1">#{order.orderNumber || order.id}</p>
            <p className="text-xs text-gray-500">{formatDate(created)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1">Billed To</div>
            <div className="font-semibold">{customerName || order.deliveryName}</div>
            {customerEmail && <div className="text-gray-600">{customerEmail}</div>}
            <div className="text-gray-600">{order.deliveryPhone}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1">Ship To</div>
            <div>{order.deliveryName}</div>
            <div className="text-gray-600">{order.deliveryAddress}</div>
            <div className="text-gray-600">{order.deliveryCity}, {order.deliveryProvince} {order.postalCode || ""}</div>
          </div>
        </div>

        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="bg-gray-100 text-left text-xs uppercase tracking-wider text-gray-600">
              <th className="px-3 py-2.5">Item</th>
              <th className="px-3 py-2.5 text-center">Qty</th>
              <th className="px-3 py-2.5 text-right">Unit</th>
              <th className="px-3 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.id} className="border-b">
                <td className="px-3 py-2.5">{it.productName || itemTitles[it.productId] || it.productId}</td>
                <td className="px-3 py-2.5 text-center">{it.quantity}</td>
                <td className="px-3 py-2.5 text-right">{formatPKR(it.price)}</td>
                <td className="px-3 py-2.5 text-right font-semibold">{formatPKR(it.price * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 text-sm space-y-1.5">
            <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatPKR(order.totalAmount)}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Delivery</span><span className="text-emerald-600 font-semibold">FREE</span></div>
            <div className="flex justify-between pt-2 border-t text-base font-bold"><span>Total</span><span className="text-emerald-600">{formatPKR(order.totalAmount)}</span></div>
            <div className="flex justify-between pt-1 text-xs text-gray-500"><span>Payment</span><span className="capitalize">{order.paymentMethod.replace("_", " ")} · {order.paymentStatus}</span></div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t text-center text-xs text-gray-500">
          Thank you for shopping with Nukta.Shop! · Free delivery on all orders · 7-day return window
        </div>
      </div>
    </div>
  );
}

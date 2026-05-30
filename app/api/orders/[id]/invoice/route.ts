import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser, isAdminAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Returns a self-contained HTML page styled for print. User uses browser
// "Save as PDF" / Ctrl+P to download. Avoids adding a heavy PDF library.
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const o = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, user: true },
  });
  if (!o) return new NextResponse("Not found", { status: 404 });

  const u = await getCurrentUser();
  if (!isAdminAuthed() && (!u || u.id !== o.userId)) return new NextResponse("Forbidden", { status: 403 });

  const itemsHtml = o.items.map(it => `
    <tr><td style="padding:6px 0;border-bottom:1px solid #eef2f7;">${it.productName} × ${it.quantity}</td>
    <td style="padding:6px 0;border-bottom:1px solid #eef2f7;text-align:right;">Rs. ${(it.price * it.quantity).toLocaleString("en-PK")}</td></tr>
  `).join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${o.orderNumber}</title>
<style>
  @page { size: A4; margin: 18mm; }
  body { font-family: -apple-system, Segoe UI, Roboto, Arial, sans-serif; color: #0F172A; max-width: 720px; margin: 0 auto; padding: 24px; }
  h1 { margin: 0; font-size: 22px; }
  .row { display: flex; justify-content: space-between; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
  .totals { width: 260px; margin-left: auto; }
  .total-row { display: flex; justify-content: space-between; padding: 4px 0; }
  .grand { font-weight: 700; color: #059669; border-top: 1px solid #e2e8f0; padding-top: 6px; margin-top: 6px; }
  .btn-print { background:#10B981; color:#fff; padding:8px 16px; border:none; border-radius:8px; cursor:pointer; font-weight:600; }
  @media print { .btn-print { display: none; } }
</style></head>
<body>
  <button class="btn-print" onclick="window.print()">🖨 Print / Save as PDF</button>
  <div class="row" style="margin-top:20px;">
    <div>
      <div style="font-weight:800;font-size:24px;">nukta<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#10B981;margin-left:4px;"></span></div>
      <p style="margin:4px 0;color:#64748B;font-size:12px;">Har Click Ka Nukta · nukta.shop · WhatsApp 0342-0286170</p>
    </div>
    <div style="text-align:right;">
      <h1>INVOICE</h1>
      <p style="margin:0;color:#64748B;font-size:12px;">#${o.orderNumber}</p>
      <p style="margin:0;color:#64748B;font-size:12px;">${o.createdAt.toLocaleDateString("en-GB")}</p>
    </div>
  </div>
  <div class="row" style="margin-top:24px;font-size:14px;">
    <div>
      <div style="font-size:11px;text-transform:uppercase;color:#64748B;margin-bottom:4px;">Billed To</div>
      <div style="font-weight:600;">${o.user.fullName}</div>
      <div style="color:#64748B;">${o.user.email}</div>
      <div style="color:#64748B;">${o.deliveryPhone}</div>
    </div>
    <div>
      <div style="font-size:11px;text-transform:uppercase;color:#64748B;margin-bottom:4px;">Ship To</div>
      <div>${o.deliveryName}</div>
      <div style="color:#64748B;">${o.deliveryAddress}</div>
      <div style="color:#64748B;">${o.deliveryCity}, ${o.deliveryProvince} ${o.postalCode || ""}</div>
    </div>
  </div>
  <table>
    <thead><tr style="background:#f1f5f9;">
      <th style="text-align:left;padding:8px;">Item</th>
      <th style="text-align:right;padding:8px;">Total</th>
    </tr></thead>
    <tbody>${itemsHtml}</tbody>
  </table>
  <div class="totals">
    <div class="total-row"><span>Subtotal</span><span>Rs. ${o.subtotal.toLocaleString("en-PK")}</span></div>
    ${o.discountAmount > 0 ? `<div class="total-row" style="color:#059669;"><span>Discount</span><span>− Rs. ${o.discountAmount.toLocaleString("en-PK")}</span></div>` : ""}
    <div class="total-row"><span>Delivery</span><span style="color:#059669;font-weight:600;">FREE</span></div>
    <div class="total-row grand"><span>Total</span><span>Rs. ${o.totalAmount.toLocaleString("en-PK")}</span></div>
    <div class="total-row" style="color:#64748B;font-size:12px;"><span>Payment</span><span>${o.paymentMethod.replace("_", " ")} · ${o.paymentStatus}</span></div>
  </div>
  <p style="margin-top:32px;color:#64748B;font-size:12px;text-align:center;">Thank you for shopping with Nukta.Shop! · Free delivery on all orders · 7-day return window</p>
</body></html>`;

  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

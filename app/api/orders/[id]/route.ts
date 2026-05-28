import { NextRequest, NextResponse } from "next/server";
import { Orders, Users, AffiliateCommissions, Transactions, AFFILIATE_RATE } from "@/lib/mock-db";
import { getCurrentUser, isAdminAuthed } from "@/lib/auth";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const o = Orders.get(params.id);
  if (!o) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const u = getCurrentUser();
  if (!isAdminAuthed() && (!u || u.id !== o.userId)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ order: o });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const before = Orders.get(params.id);
  if (!before) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const o = Orders.update(params.id, body)!;

  // Trigger affiliate commission when payment becomes "verified" for the first time
  if (before.paymentStatus !== "verified" && o.paymentStatus === "verified") {
    const buyer = Users.get(o.userId);
    if (buyer?.referredById) {
      const affiliate = Users.get(buyer.referredById);
      if (affiliate) {
        const amount = Math.round(o.totalAmount * AFFILIATE_RATE);
        AffiliateCommissions.create({ affiliateId: affiliate.id, orderId: o.id, amount, status: "credited" });
        Users.update(affiliate.id, {
          walletBalance: affiliate.walletBalance + amount,
          affiliateEarnings: affiliate.affiliateEarnings + amount,
        });
        Transactions.create({
          userId: affiliate.id, type: "affiliate", amount, method: "nukta_wallet",
          status: "approved", note: `5% affiliate commission for order ${o.id}`,
        });
      }
    }
  }

  return NextResponse.json({ order: o });
}

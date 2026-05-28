import { NextRequest, NextResponse } from "next/server";
import { Orders, Users, Transactions, Products } from "@/lib/mock-db";
import { getCurrentUser, isAdminAuthed } from "@/lib/auth";

export async function GET(_req: NextRequest) {
  if (isAdminAuthed()) {
    return NextResponse.json({ orders: Orders.list() });
  }
  const u = getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ orders: Orders.list({ userId: u.id }) });
}

export async function POST(req: NextRequest) {
  const u = getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  // Stock check
  for (const it of body.items) {
    const p = Products.get(it.productId);
    if (!p) return NextResponse.json({ error: `Product not found: ${it.productId}` }, { status: 400 });
    if (p.stock < it.quantity) return NextResponse.json({ error: `Not enough stock for ${p.title}` }, { status: 400 });
  }

  // Wallet pre-check
  if (body.paymentMethod === "nukta_wallet" && u.walletBalance < body.totalAmount) {
    return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
  }

  const order = Orders.create({
    userId: u.id,
    items: body.items.map((i: any) => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
    totalAmount: body.totalAmount,
    paymentMethod: body.paymentMethod,
    paymentStatus: body.paymentMethod === "nukta_wallet" ? "verified" : "pending",
    transactionId: body.transactionId,
    paymentProofUrl: body.paymentProofUrl,
    orderStatus: body.paymentMethod === "nukta_wallet" ? "processing" : "pending",
    deliveryName: body.deliveryName,
    deliveryPhone: body.deliveryPhone,
    deliveryAddress: body.deliveryAddress,
    deliveryCity: body.deliveryCity,
    deliveryProvince: body.deliveryProvince,
    postalCode: body.postalCode,
    deliveryNote: body.deliveryNote,
    deliveryStatus: "pending",
  });

  // Decrement stock
  body.items.forEach((it: any) => {
    const p = Products.get(it.productId);
    if (p) Products.update(p.id, { stock: Math.max(0, p.stock - it.quantity) });
  });

  if (body.paymentMethod === "nukta_wallet") {
    Users.update(u.id, { walletBalance: u.walletBalance - body.totalAmount });
    Transactions.create({
      userId: u.id, type: "purchase", amount: body.totalAmount, method: "nukta_wallet",
      status: "approved", note: `Order ${order.id}`,
    });
  }

  return NextResponse.json({ order });
}

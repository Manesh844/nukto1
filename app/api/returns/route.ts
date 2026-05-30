import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeText } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const order = await prisma.order.findUnique({ where: { id: body.orderId } });
  if (!order || order.userId !== u.id) return NextResponse.json({ error: "Not your order" }, { status: 403 });
  if (order.orderStatus !== "delivered") return NextResponse.json({ error: "Order not yet delivered" }, { status: 400 });
  if (order.deliveredAt && Date.now() - order.deliveredAt.getTime() > 7 * 86400_000) {
    return NextResponse.json({ error: "Return window closed (7 days)" }, { status: 400 });
  }

  const r = await prisma.returnRequest.upsert({
    where: { orderId: order.id },
    create: {
      orderId: order.id,
      userId: u.id,
      reason: sanitizeText(body.reason, 100),
      description: sanitizeText(body.description || "", 1000),
    },
    update: {
      reason: sanitizeText(body.reason, 100),
      description: sanitizeText(body.description || "", 1000),
      status: "pending",
    },
  });
  return NextResponse.json({ request: r });
}

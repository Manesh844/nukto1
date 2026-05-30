import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const addresses = await prisma.address.findMany({
    where: { userId: u.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (body.isDefault) {
    await prisma.address.updateMany({ where: { userId: u.id }, data: { isDefault: false } });
  }
  const a = await prisma.address.create({
    data: {
      userId: u.id,
      label: body.label || "Home",
      fullName: body.fullName,
      phone: body.phone,
      addressLine1: body.addressLine1,
      addressLine2: body.addressLine2,
      city: body.city,
      province: body.province,
      postalCode: body.postalCode,
      country: body.country || "Pakistan",
      isDefault: !!body.isDefault,
    },
  });
  return NextResponse.json({ address: a });
}

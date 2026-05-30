import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const data: any = {};
    ["fullName", "phone", "gender", "city", "province"].forEach((k) => {
      if (body[k] !== undefined) data[k] = body[k];
    });
    if (body.email && body.email !== u.email) {
      const exists = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
      if (exists) return NextResponse.json({ error: "Email already in use" }, { status: 409 });
      data.email = body.email.toLowerCase();
    }
    if (body.dateOfBirth) data.dateOfBirth = new Date(body.dateOfBirth);
    const updated = await prisma.user.update({ where: { id: u.id }, data });
    const { password, ...safe } = updated;
    return NextResponse.json({ user: safe });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

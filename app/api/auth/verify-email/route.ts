import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendWelcomeEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = new URL(req.url).searchParams.get("token");
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  if (!token) return NextResponse.redirect(`${base}/login?verified=fail`);

  const user = await prisma.user.findUnique({ where: { emailVerifyToken: token } });
  if (!user || !user.emailVerifyExpires || user.emailVerifyExpires < new Date()) {
    return NextResponse.redirect(`${base}/login?verified=expired`);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerifiedAt: new Date(), emailVerifyToken: null, emailVerifyExpires: null },
  });

  sendWelcomeEmail(user.email, user.fullName).catch(() => {});
  return NextResponse.redirect(`${base}/login?verified=success`);
}

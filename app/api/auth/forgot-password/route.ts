import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateToken, addHours } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/email";
import { verifyCaptcha } from "@/lib/captcha";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (!rateLimit(`forgot:${ip}`, 3, 60_000).ok) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const { email, captchaToken } = await req.json();
    if (!(await verifyCaptcha(captchaToken, ip))) return NextResponse.json({ error: "Captcha failed" }, { status: 400 });
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Always return success to avoid leaking which emails exist
    if (user) {
      const token = generateToken();
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordResetToken: token, passwordResetExpires: addHours(1) },
      });
      sendPasswordResetEmail(user.email, user.fullName, token).catch(() => {});
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

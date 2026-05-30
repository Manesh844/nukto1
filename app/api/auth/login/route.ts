import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createUserSession, verifyPassword } from "@/lib/auth";
import { verifyCaptcha } from "@/lib/captcha";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = rateLimit(`login:${ip}`, 10, 60_000);
    if (!rl.ok) return NextResponse.json({ error: "Too many login attempts" }, { status: 429 });

    const { handle, password, captchaToken } = await req.json();
    if (!(await verifyCaptcha(captchaToken, ip))) return NextResponse.json({ error: "Captcha failed" }, { status: 400 });
    if (!handle || !password) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const h = String(handle).toLowerCase();
    const user = await prisma.user.findFirst({ where: { OR: [{ email: h }, { username: h }] } });

    if (!user || !verifyPassword(password, user.password)) {
      audit("user.login_failed", { userId: user?.id, ipAddress: ip });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    if (user.status !== "active") return NextResponse.json({ error: "Account is banned" }, { status: 403 });

    createUserSession(user.id);
    audit("user.login", { userId: user.id, ipAddress: ip });

    return NextResponse.json({
      user: { id: user.id, fullName: user.fullName, username: user.username, email: user.email, isEmailVerified: user.isEmailVerified },
    });
  } catch (e: any) {
    console.error("[login]", e);
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}

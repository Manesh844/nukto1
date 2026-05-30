import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createUserSession, hashPassword } from "@/lib/auth";
import { verifyCaptcha } from "@/lib/captcha";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { generateToken, addHours } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { sanitizeText, isValidEmail, isValidPKPhone } from "@/lib/sanitize";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = rateLimit(`signup:${ip}`, 5, 60_000);
    if (!rl.ok) return NextResponse.json({ error: "Too many signups, try again later." }, { status: 429 });

    const body = await req.json();
    if (!(await verifyCaptcha(body.captchaToken, ip))) {
      return NextResponse.json({ error: "Captcha failed" }, { status: 400 });
    }

    const required = ["fullName", "username", "email", "password", "phone", "gender", "city"];
    for (const k of required) if (!body[k]) return NextResponse.json({ error: `Missing ${k}` }, { status: 400 });
    if (!body.agreedToTerms) return NextResponse.json({ error: "You must accept the Terms" }, { status: 400 });
    if (!isValidEmail(body.email)) return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    if (!isValidPKPhone(body.phone)) return NextResponse.json({ error: "Invalid Pakistani phone (03XX-XXXXXXX)" }, { status: 400 });
    if (body.password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });

    const email = body.email.toLowerCase();
    const username = body.username.toLowerCase();

    if (await prisma.user.findUnique({ where: { email } })) return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    if (await prisma.user.findUnique({ where: { username } })) return NextResponse.json({ error: "Username taken" }, { status: 409 });

    let referredById: string | null = null;
    if (body.referralCode) {
      const ref = await prisma.user.findUnique({ where: { referralCode: body.referralCode.trim() } });
      if (ref) referredById = ref.id;
    }

    const emailVerifyToken = generateToken();
    const user = await prisma.user.create({
      data: {
        fullName: sanitizeText(body.fullName, 100),
        username,
        email,
        password: hashPassword(body.password),
        phone: body.phone,
        gender: body.gender,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
        city: body.city,
        province: body.province || "",
        role: "user",
        status: "active",
        agreedToTerms: true,
        referredById,
        emailVerifyToken,
        emailVerifyExpires: addHours(24),
      },
    });

    // Fire email (don't await — keep signup fast)
    sendVerificationEmail(user.email, user.fullName, emailVerifyToken).catch(() => {});

    createUserSession(user.id);
    audit("user.signup", { userId: user.id, ipAddress: ip });

    return NextResponse.json({
      user: { id: user.id, fullName: user.fullName, username: user.username, email: user.email, isEmailVerified: user.isEmailVerified },
      needsVerification: true,
    });
  } catch (e: any) {
    console.error("[signup]", e);
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}

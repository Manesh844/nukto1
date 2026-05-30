import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { readPending, getPendingCookie, clearPendingCookie } from "@/lib/google-oauth";
import { createUserSession, hashPassword } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/email";
import { isValidPKPhone, sanitizeText } from "@/lib/sanitize";
import { audit } from "@/lib/audit";
import crypto from "crypto";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const pendingTok = getPendingCookie();
    const pending = readPending<{ googleId: string; email: string; name: string; picture?: string }>(pendingTok);
    if (!pending) return NextResponse.json({ error: "Google session expired. Please try again." }, { status: 400 });

    const body = await req.json();
    if (!body.agreedToTerms) return NextResponse.json({ error: "Please accept the Terms" }, { status: 400 });
    if (!isValidPKPhone(body.phone)) return NextResponse.json({ error: "Invalid Pakistani phone" }, { status: 400 });

    const username = (body.username || pending.email.split("@")[0]).toLowerCase().replace(/[^a-z0-9_]/g, "");

    // Username uniqueness — append digits if taken
    let finalUsername = username;
    let n = 0;
    while (await prisma.user.findUnique({ where: { username: finalUsername } })) {
      n++; finalUsername = username + n;
      if (n > 50) break;
    }

    let referredById: string | null = null;
    if (body.referralCode) {
      const ref = await prisma.user.findUnique({ where: { referralCode: body.referralCode.trim() } });
      if (ref) referredById = ref.id;
    }

    const user = await prisma.user.create({
      data: {
        email: pending.email,
        password: hashPassword(crypto.randomBytes(16).toString("hex")), // random password — they'll always use Google
        fullName: sanitizeText(body.fullName || pending.name, 100),
        username: finalUsername,
        phone: body.phone,
        gender: body.gender,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
        city: body.city,
        province: body.province || "",
        googleId: pending.googleId,
        googleAvatarUrl: pending.picture,
        avatarUrl: pending.picture,
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
        agreedToTerms: true,
        referredById,
      },
    });

    clearPendingCookie();
    createUserSession(user.id);
    sendWelcomeEmail(user.email, user.fullName).catch(() => {});
    audit("user.signup_google", { userId: user.id });

    return NextResponse.json({ user: { id: user.id, fullName: user.fullName, username: user.username, email: user.email } });
  } catch (e: any) {
    console.error("[google complete]", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// GET — fetch pending Google info for the complete-profile form
export async function GET() {
  const pendingTok = getPendingCookie();
  const pending = readPending<{ email: string; name: string; picture?: string }>(pendingTok);
  if (!pending) return NextResponse.json({ error: "No pending Google signup" }, { status: 404 });
  return NextResponse.json({ pending });
}

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { exchangeCode, getProfile, getStateCookie, clearStateCookie, signPending, setPendingCookie } from "@/lib/google-oauth";
import { createUserSession } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code) return NextResponse.redirect(`${base}/login?google=missing_code`);

    const savedState = getStateCookie();
    clearStateCookie();
    if (!savedState || savedState !== state) return NextResponse.redirect(`${base}/login?google=bad_state`);

    const tokens = await exchangeCode(code);
    const profile = await getProfile(tokens.access_token);

    // 1) Existing user by googleId or email?
    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId: profile.googleId }, { email: profile.email }] },
    });

    if (user) {
      // Link googleId if not linked yet
      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: profile.googleId,
            googleAvatarUrl: profile.picture,
            isEmailVerified: true,
            emailVerifiedAt: user.emailVerifiedAt || new Date(),
          },
        });
      }
      createUserSession(user.id);
      return NextResponse.redirect(`${base}/account`);
    }

    // 2) New user → stash Google data + redirect to complete-profile
    const pending = signPending({
      googleId: profile.googleId,
      email: profile.email,
      name: profile.name,
      picture: profile.picture,
    });
    setPendingCookie(pending);
    return NextResponse.redirect(`${base}/complete-profile`);
  } catch (e: any) {
    console.error("[google callback]", e);
    return NextResponse.redirect(`${base}/login?google=error`);
  }
}

import { NextResponse } from "next/server";
import crypto from "crypto";
import { buildAuthUrl, setStateCookie } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return NextResponse.json({ error: "Google OAuth not configured" }, { status: 500 });
  }
  const state = crypto.randomBytes(16).toString("hex");
  setStateCookie(state);
  return NextResponse.redirect(buildAuthUrl(state));
}

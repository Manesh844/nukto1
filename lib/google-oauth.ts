// Google OAuth 2.0 helpers — uses the OAuth Authorization Code flow.
// Set these in your Google Cloud Console OAuth Client:
//   Authorized redirect URI = ${NEXT_PUBLIC_APP_URL}/api/auth/google/callback

import crypto from "crypto";
import { cookies } from "next/headers";

const SECRET = process.env.NEXTAUTH_SECRET || "dev-secret";

export function buildAuthUrl(state: string): string {
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const redirectUri = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/api/auth/google/callback";
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeCode(code: string) {
  const redirectUri = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/api/auth/google/callback";
  const body = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body });
  if (!r.ok) throw new Error("Google token exchange failed");
  return r.json() as Promise<{ access_token: string; id_token: string; expires_in: number }>;
}

export async function getProfile(accessToken: string) {
  const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!r.ok) throw new Error("Google profile fetch failed");
  const j = await r.json();
  return {
    googleId: j.sub as string,
    email: (j.email as string).toLowerCase(),
    name: j.name as string,
    picture: j.picture as string | undefined,
    emailVerified: j.email_verified === true,
  };
}

// Short-lived signed cookie carrying the in-progress Google profile so the user
// can complete their profile (phone, gender, dob, city, province) on the next page.
export function signPending(data: object): string {
  const body = Buffer.from(JSON.stringify({ ...data, ts: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return body + "." + sig;
}
export function readPending<T = any>(token?: string | null): T | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (sig !== expected) return null;
  try {
    const obj = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (Date.now() - obj.ts > 30 * 60 * 1000) return null; // 30 min
    return obj;
  } catch { return null; }
}

export function setPendingCookie(token: string) {
  cookies().set("nukta_google_pending", token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 60,
    secure: process.env.NODE_ENV === "production",
  });
}
export function clearPendingCookie() { cookies().delete("nukta_google_pending"); }
export function getPendingCookie(): string | null {
  return cookies().get("nukta_google_pending")?.value || null;
}

export function setStateCookie(state: string) {
  cookies().set("nukta_oauth_state", state, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 10 * 60,
    secure: process.env.NODE_ENV === "production",
  });
}
export function getStateCookie(): string | null {
  return cookies().get("nukta_oauth_state")?.value || null;
}
export function clearStateCookie() { cookies().delete("nukta_oauth_state"); }

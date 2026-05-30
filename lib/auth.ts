// Auth helpers — Prisma-backed.
// User passwords: bcryptjs.
// Sessions: HMAC-signed cookies (nukta_session for users, nukta_admin for admins).

import { cookies } from "next/headers";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import prisma from "./prisma";

const SECRET = process.env.NEXTAUTH_SECRET || "dev-secret-change-me";

function sign(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return body + "." + sig;
}

function verify(token: string): any | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { return JSON.parse(Buffer.from(body, "base64url").toString("utf8")); }
  catch { return null; }
}

export function createUserSession(userId: string) {
  const token = sign({ uid: userId, ts: Date.now() });
  cookies().set("nukta_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearUserSession() {
  cookies().delete("nukta_session");
}

/** ⚠️ ASYNC: every caller MUST `await getCurrentUser()` */
export async function getCurrentUser() {
  const t = cookies().get("nukta_session")?.value;
  if (!t) return null;
  const payload = verify(t);
  if (!payload?.uid) return null;
  try {
    return await prisma.user.findUnique({ where: { id: payload.uid } });
  } catch {
    return null;
  }
}

export function createAdminSession() {
  const token = sign({ admin: true, ts: Date.now() });
  cookies().set("nukta_admin", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export function clearAdminSession() {
  cookies().delete("nukta_admin");
}

export function isAdminAuthed(): boolean {
  const t = cookies().get("nukta_admin")?.value;
  if (!t) return false;
  return !!verify(t)?.admin;
}

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain: string, hash: string): boolean {
  if (/^[a-f0-9]{64}$/i.test(hash)) {
    const sha = crypto.createHash("sha256").update(plain + ":" + SECRET).digest("hex");
    return sha === hash;
  }
  try { return bcrypt.compareSync(plain, hash); }
  catch { return false; }
}

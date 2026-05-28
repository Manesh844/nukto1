// Lightweight auth helpers (interim).
// User passwords: hashed with bcryptjs.
// Sessions: HMAC-signed cookies (nukta_session for users, nukta_admin for admins).
// When you connect Prisma + NextAuth, this file can be deleted in favour of NextAuth + PrismaAdapter.

import { cookies } from "next/headers";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Users } from "./mock-db";
import type { User } from "./types";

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
  // Constant-time compare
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

export function getCurrentUser(): User | null {
  const t = cookies().get("nukta_session")?.value;
  if (!t) return null;
  const payload = verify(t);
  if (!payload?.uid) return null;
  return Users.get(payload.uid);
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

// bcrypt password hashing
export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain: string, hash: string): boolean {
  // Legacy SHA-256 fallback: if hash is 64 hex chars, treat as old format
  if (/^[a-f0-9]{64}$/i.test(hash)) {
    const sha = crypto.createHash("sha256").update(plain + ":" + SECRET).digest("hex");
    return sha === hash;
  }
  try { return bcrypt.compareSync(plain, hash); }
  catch { return false; }
}

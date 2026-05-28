import { NextRequest, NextResponse } from "next/server";
import { Users } from "@/lib/mock-db";
import { createUserSession, hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const required = ["fullName", "username", "email", "password", "phone", "gender", "city"];
  for (const k of required) if (!body[k]) return NextResponse.json({ error: `Missing ${k}` }, { status: 400 });
  if (!body.agreedToTerms) return NextResponse.json({ error: "You must accept the Terms" }, { status: 400 });

  if (Users.getByEmailOrUsername(body.email))    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  if (Users.getByEmailOrUsername(body.username)) return NextResponse.json({ error: "Username taken" }, { status: 409 });

  // Referral handling
  let referredById: string | null = null;
  if (body.referralCode) {
    const ref = Users.getByReferralCode(body.referralCode.trim().toUpperCase());
    if (ref) referredById = ref.id;
  }

  const user = Users.create({
    fullName: body.fullName,
    username: body.username,
    email: body.email.toLowerCase(),
    password: hashPassword(body.password),
    phone: body.phone,
    gender: body.gender,
    dateOfBirth: body.dateOfBirth || null,
    city: body.city,
    avatarUrl: null,
    role: "user",
    status: "active",
    walletBalance: 0,
    agreedToTerms: true,
    referredById,
  });

  createUserSession(user.id);
  return NextResponse.json({
    user: { id: user.id, fullName: user.fullName, username: user.username, email: user.email },
  });
}

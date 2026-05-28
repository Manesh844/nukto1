import { NextRequest, NextResponse } from "next/server";
import { Users } from "@/lib/mock-db";
import { createUserSession, verifyPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { handle, password } = await req.json();
  if (!handle || !password) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const user = Users.getByEmailOrUsername(handle);
  if (!user || !verifyPassword(password, user.password)) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  if (user.status !== "active") return NextResponse.json({ error: "Account is banned" }, { status: 403 });
  createUserSession(user.id);
  return NextResponse.json({ user: { id: user.id, fullName: user.fullName, username: user.username, email: user.email } });
}

// File upload — tries /public/uploads (local dev) then falls back to base64 data URL.
// For production scale, replace with Vercel Blob / S3 / Cloudinary.
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cid } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

export async function POST(req: NextRequest) {
  const u = getCurrentUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Only PNG, JPG, or WebP images allowed" }, { status: 400 });
  if (file.size > MAX_SIZE) return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });

  const bytes = Buffer.from(await file.arrayBuffer());

  // Try filesystem first (local dev). On Vercel this throws (read-only) — fall back to data URL.
  try {
    if (process.env.NODE_ENV === "development") {
      const { writeFile, mkdir } = await import("fs/promises");
      const path = await import("path");
      const ext = (file.name.split(".").pop() || "png").toLowerCase();
      const name = `${cid("up")}.${ext}`;
      const dir = path.join(process.cwd(), "public", "uploads");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, name), bytes);
      return NextResponse.json({ url: `/uploads/${name}` });
    }
  } catch {
    // fall through to data URL
  }

  // Data URL fallback (works everywhere, including Vercel serverless)
  const base64 = bytes.toString("base64");
  return NextResponse.json({ url: `data:${file.type};base64,${base64}` });
}

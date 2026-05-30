// File upload → Supabase Storage (with local-disk fallback for dev without Supabase env vars).
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdminAuthed } from "@/lib/auth";
import { supabaseAdmin, PRODUCT_BUCKET } from "@/lib/supabase";
import { cid } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export async function POST(req: NextRequest) {
  // Allow admins OR logged-in users (the latter is for payment-proof uploads)
  const admin = isAdminAuthed();
  const user = admin ? null : await getCurrentUser();
  if (!admin && !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file") as File | null;
  const folder = (form.get("folder") as string) || (admin ? "products" : "proofs");

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Only JPG, PNG, or WebP" }, { status: 400 });
  if (file.size > MAX_SIZE) return NextResponse.json({ error: "Max 5MB" }, { status: 400 });

  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  const path = `${folder}/${Date.now()}-${cid("up").replace(/^up_/, "")}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  // === SUPABASE STORAGE ===
  if (supabaseAdmin) {
    try {
      const { error: upErr } = await supabaseAdmin.storage
        .from(PRODUCT_BUCKET)
        .upload(path, bytes, {
          contentType: file.type,
          cacheControl: "3600",
          upsert: false,
        });

      if (upErr) throw upErr;

      const { data: { publicUrl } } = supabaseAdmin.storage
        .from(PRODUCT_BUCKET)
        .getPublicUrl(path);

      return NextResponse.json({ url: publicUrl });
    } catch (e: any) {
      console.error("[upload] Supabase error:", e);
      return NextResponse.json({ error: e.message || "Upload failed" }, { status: 500 });
    }
  }

  // === DEV FALLBACK (no Supabase configured) — base64 data URL ===
  console.warn("[upload] SUPABASE_SERVICE_ROLE_KEY not set — returning data URL");
  const base64 = bytes.toString("base64");
  return NextResponse.json({ url: `data:${file.type};base64,${base64}` });
}

// DELETE — remove an image from Supabase Storage
export async function DELETE(req: NextRequest) {
  if (!isAdminAuthed()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { url } = await req.json();
  if (!url) return NextResponse.json({ error: "Missing url" }, { status: 400 });

  if (!supabaseAdmin) return NextResponse.json({ ok: true, note: "Supabase not configured" });

  // Extract path from public URL: .../storage/v1/object/public/product-images/<PATH>
  const m = url.match(/\/public\/[^/]+\/(.+)$/);
  const path = m?.[1];
  if (!path) return NextResponse.json({ error: "Could not parse URL" }, { status: 400 });

  const { error } = await supabaseAdmin.storage.from(PRODUCT_BUCKET).remove([path]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

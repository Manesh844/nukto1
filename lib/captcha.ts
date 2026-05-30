// Cloudflare Turnstile server-side verification
// Docs: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

export async function verifyCaptcha(token: string, ip?: string): Promise<boolean> {
  const secret = process.env.CF_TURNSTILE_SECRET_KEY;
  // Allow bypass in dev when no key is set
  if (!secret) {
    console.warn("[captcha] CF_TURNSTILE_SECRET_KEY missing — skipping verification");
    return true;
  }
  if (!token) return false;
  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token);
    if (ip) form.set("remoteip", ip);

    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    });
    const d = await r.json();
    return d.success === true;
  } catch (e: any) {
    console.error("[captcha] verify failed:", e.message);
    return false;
  }
}

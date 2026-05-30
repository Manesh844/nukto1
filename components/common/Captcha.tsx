"use client";
import { useEffect, useState } from "react";
import { Turnstile } from "react-turnstile";

export default function Captcha({ onVerify }: { onVerify: (token: string) => void }) {
  const [mounted, setMounted] = useState(false);
  const siteKey = process.env.NEXT_PUBLIC_CF_TURNSTILE_SITE_KEY;

  useEffect(() => { setMounted(true); }, []);

  // Dev-bypass: when no site key, auto-fire dummy token once
  useEffect(() => {
    if (mounted && !siteKey) onVerify("dev-bypass-token");
  }, [mounted, siteKey, onVerify]);

  if (!mounted) return <div className="h-[65px]" />;

  if (!siteKey) {
    return (
      <div className="rounded-lg p-3 text-xs text-ink-muted text-center" style={{ background: "var(--bg-elev)", border: "1px dashed var(--border)" }}>
        Captcha disabled (no site key set)
      </div>
    );
  }
  return (
    <Turnstile sitekey={siteKey} onVerify={onVerify} theme="auto" size="normal" />
  );
}

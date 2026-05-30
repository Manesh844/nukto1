"use client";
import { useEffect, useState } from "react";
import { Cookie, X } from "lucide-react";

export default function CookieConsent() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem("nukta-cookie-consent")) setTimeout(() => setShow(true), 1500);
  }, []);
  function accept() { localStorage.setItem("nukta-cookie-consent", "accepted"); setShow(false); }
  if (!show) return null;
  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-[90] glass rounded-2xl p-4 shadow-2xl flex items-start gap-3">
      <Cookie size={20} className="text-gold-brand shrink-0 mt-0.5" />
      <div className="flex-1 text-sm">
        <p className="text-ink-secondary">We use cookies for cart, login, and to improve your experience. By using Nukta.Shop you agree to our cookie use.</p>
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        <button onClick={accept} className="btn-primary text-xs px-3 py-1.5">Accept</button>
        <a href="/terms" className="text-xs text-ink-muted hover:underline text-center">Learn more</a>
      </div>
    </div>
  );
}

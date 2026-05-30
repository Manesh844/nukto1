"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/stores/langStore";

export default function LangToggle() {
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <button
      onClick={() => setLang(lang === "en" ? "ur" : "en")}
      className="grid h-10 w-10 place-items-center rounded-xl text-xs font-bold border"
      style={{ background: "var(--bg-elev)", borderColor: "var(--border)", color: "var(--text-primary)" }}
      title={lang === "en" ? "اردو" : "English"}
    >
      {lang === "en" ? "اردو" : "EN"}
    </button>
  );
}

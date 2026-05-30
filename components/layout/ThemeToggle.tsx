"use client";
import { useEffect, useState } from "react";
import { Sun, Moon, Sparkles } from "lucide-react";
import { useTheme, type Theme } from "@/stores/themeStore";

const options: { v: Theme; label: string; I: any }[] = [
  { v: "light",  label: "Light",  I: Sun },
  { v: "dark",   label: "Dark",   I: Moon },
  { v: "purple", label: "Purple", I: Sparkles },
];

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-10 w-10" />;

  if (compact) {
    const next: Theme = theme === "light" ? "dark" : theme === "dark" ? "purple" : "light";
    const Cur = options.find((o) => o.v === theme)!.I;
    return (
      <button
        onClick={() => setTheme(next)}
        title={`Switch to ${next}`}
        className="grid h-10 w-10 place-items-center rounded-xl border transition"
        style={{ background: "var(--bg-elev)", borderColor: "var(--border)", color: "var(--text-primary)" }}
      >
        <Cur size={17} />
      </button>
    );
  }

  return (
    <div className="inline-flex p-1 rounded-xl border" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
      {options.map((o) => {
        const active = theme === o.v;
        return (
          <button
            key={o.v}
            onClick={() => setTheme(o.v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${active ? "shadow-sm" : "opacity-60 hover:opacity-100"}`}
            style={active ? { background: "var(--emerald)", color: "#fff" } : { color: "var(--text-primary)" }}
          >
            <o.I size={13} />
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

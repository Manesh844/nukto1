import { cn } from "@/lib/utils";

export default function StatCard({ label, value, sub, accent = "emerald" }: { label: string; value: string | number; sub?: string; accent?: "emerald" | "gold" | "red" | "neutral" }) {
  const colors = {
    emerald: "from-emerald-brand/20 to-transparent",
    gold:    "from-gold-brand/20 to-transparent",
    red:     "from-red-500/20 to-transparent",
    neutral: "from-white/5 to-transparent",
  } as const;
  return (
    <div className={cn("glass rounded-2xl p-5 bg-gradient-to-br", colors[accent])}>
      <div className="text-xs uppercase tracking-wider text-ink-secondary">{label}</div>
      <div className="text-2xl md:text-3xl font-extrabold mt-1.5">{value}</div>
      {sub && <div className="text-xs text-ink-muted mt-1">{sub}</div>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function FAQ({ faqs }: { faqs: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-2">
      {faqs.map((f, i) => (
        <div key={i} className="glass rounded-xl overflow-hidden">
          <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-white/[0.02]">
            <span className="font-semibold">{f.q}</span>
            <ChevronDown size={18} className={`transition ${open === i ? "rotate-180 text-emerald-brand" : "text-ink-muted"}`} />
          </button>
          {open === i && <div className="px-5 pb-4 text-sm text-ink-secondary leading-7 border-t border-white/5 pt-3">{f.a}</div>}
        </div>
      ))}
    </div>
  );
}

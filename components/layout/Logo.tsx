import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-1 font-extrabold text-[22px] tracking-tight", className)}>
      <span>nukta</span>
      <span className="mt-1.5 inline-block h-2.5 w-2.5 rounded-full bg-emerald-brand shadow-[0_0_18px_#10B981]" />
    </Link>
  );
}

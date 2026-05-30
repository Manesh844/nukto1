"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ProductRowActions({ id }: { id: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function del() {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    setDeleting(true);
    try {
      const r = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Delete failed");
      toast.success("Product deleted");
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setDeleting(false); }
  }

  return (
    <div className="flex gap-1">
      <Link href={`/admin/products/${id}/edit`} className="grid h-8 w-8 place-items-center rounded-lg hover:text-emerald-brand" style={{ background: "var(--bg-elev)" }}>
        <Edit2 size={14} />
      </Link>
      <button onClick={del} disabled={deleting} className="grid h-8 w-8 place-items-center rounded-lg text-red-400 hover:bg-red-500/10" style={{ background: "var(--bg-elev)" }}>
        <Trash2 size={14} />
      </button>
    </div>
  );
}

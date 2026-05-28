"use client";
import { useRef, useState } from "react";
import { Upload, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function FileUpload({
  onUpload,
  label = "Upload payment screenshot",
  accept = "image/*",
}: {
  onUpload: (url: string) => void;
  label?: string;
  accept?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Upload failed");
      setPreview(d.url);
      onUpload(d.url);
      toast.success("File uploaded");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  }

  if (preview) {
    return (
      <div className="relative inline-block">
        <img src={preview} alt="Uploaded" className="h-24 rounded-lg border border-emerald-brand/40" />
        <button
          type="button"
          onClick={() => { setPreview(null); onUpload(""); }}
          className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-red-500 text-white"
        >
          <X size={12} />
        </button>
        <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-emerald-brand/90 text-[#06281b] text-[10px] font-bold flex items-center gap-1">
          <Check size={10} /> Uploaded
        </div>
      </div>
    );
  }

  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-2 rounded-lg border border-dashed border-white/20 bg-white/[0.02] hover:bg-white/[0.05] px-4 py-3 text-sm w-full justify-center"
      >
        {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {uploading ? "Uploading..." : label}
      </button>
    </>
  );
}

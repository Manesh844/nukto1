"use client";
import { useRef, useState } from "react";
import { Upload, X, Star, Loader2, GripVertical } from "lucide-react";
import { toast } from "sonner";

interface Props {
  images: string[];
  onImagesChange: (urls: string[]) => void;
  maxImages?: number;
  folder?: string;
}

export default function ImageUploader({
  images,
  onImagesChange,
  maxImages = 5,
  folder = "products",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function handleFiles(files: FileList | File[]) {
    const arr = Array.from(files);
    const remaining = maxImages - images.length;
    if (remaining <= 0) return toast.error(`Max ${maxImages} images`);
    const toUpload = arr.slice(0, remaining);

    setUploading(true);
    const uploaded: string[] = [];
    try {
      for (const file of toUpload) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", folder);
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Upload failed");
        uploaded.push(d.url);
      }
      onImagesChange([...images, ...uploaded]);
      toast.success(`✓ ${uploaded.length} image(s) uploaded`);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(url: string) {
    try {
      // Best-effort delete from storage (non-blocking failure ok)
      fetch("/api/upload", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      }).catch(() => {});
    } finally {
      onImagesChange(images.filter((u) => u !== url));
    }
  }

  function setPrimary(url: string) {
    const reordered = [url, ...images.filter((u) => u !== url)];
    onImagesChange(reordered);
    toast.success("Set as primary image");
  }

  return (
    <div>
      {/* Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
          {images.map((url, i) => (
            <div key={url} className="relative group rounded-lg overflow-hidden border" style={{ borderColor: "var(--border)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Image ${i + 1}`} className="aspect-square w-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                {i !== 0 && (
                  <button type="button" onClick={() => setPrimary(url)} className="grid h-8 w-8 place-items-center rounded-full bg-white text-gray-800" title="Make primary">
                    <Star size={14} />
                  </button>
                )}
                <button type="button" onClick={() => remove(url)} className="grid h-8 w-8 place-items-center rounded-full bg-red-500 text-white" title="Remove">
                  <X size={14} />
                </button>
              </div>
              {i === 0 && (
                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-gold-brand text-white flex items-center gap-0.5">
                  <Star size={10} fill="currentColor" /> Primary
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Dropzone */}
      {images.length < maxImages && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition ${dragOver ? "border-emerald-brand" : ""}`}
          style={{ borderColor: dragOver ? "var(--emerald)" : "var(--border)", background: dragOver ? "var(--emerald-bg)" : "var(--bg-elev)" }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/jpg,image/webp"
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="animate-spin text-emerald-brand" size={24} />
              <span className="text-sm">Uploading…</span>
            </div>
          ) : (
            <>
              <Upload className="mx-auto mb-2 text-emerald-brand" size={24} />
              <div className="text-sm font-semibold">Drop images here or click to upload</div>
              <div className="text-xs text-ink-muted mt-1">PNG, JPG, WebP · Max {maxImages} · 5MB each · {images.length}/{maxImages} used</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

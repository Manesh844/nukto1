"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload, FileText } from "lucide-react";
import { toast } from "sonner";

export default function ImportPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ created: number; errors: any[] } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return toast.error("Pick a CSV file");
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/admin/products/import", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setResult(d);
      toast.success(`✓ Created ${d.created} product(s)`);
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setImporting(false); }
  }

  const sampleCsv = `title,price,originalPrice,stock,category,description,images,targetGender,targetAgeMin,targetAgeMax,targetCities
Test Earbuds,2999,3500,50,audio,Premium earbuds with ANC,,male,18,28,Karachi|Lahore
Test Lipstick,1200,,80,beauty,Long-lasting matte,,female,16,40,
`;

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <Link href="/admin/products" className="text-xs text-emerald-brand hover:underline">← Back to products</Link>
      <h1 className="text-2xl md:text-3xl font-bold mt-2 mb-1">Bulk Import (CSV)</h1>
      <p className="text-sm text-ink-secondary mb-6">Upload a CSV file to create multiple products at once.</p>

      <div className="glass rounded-2xl p-6 mb-5">
        <h3 className="font-semibold mb-2 flex items-center gap-2"><FileText size={16} /> CSV format</h3>
        <p className="text-xs text-ink-secondary mb-2">Required columns: <code>title, price, category</code>. Optional: <code>originalPrice, stock, description, images (pipe-separated URLs), targetGender (male/female/all), targetAgeMin, targetAgeMax, targetCities (pipe-separated)</code></p>
        <pre className="text-xs p-3 rounded-lg overflow-x-auto font-mono" style={{ background: "var(--bg-page)" }}>{sampleCsv}</pre>
        <a download="nukta-products-sample.csv" href={`data:text/csv,${encodeURIComponent(sampleCsv)}`} className="text-xs text-emerald-brand hover:underline">Download sample CSV</a>
      </div>

      <form onSubmit={submit} className="glass rounded-2xl p-6">
        <input type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-sm mb-4" />
        <button disabled={importing || !file} className="btn-primary"><Upload size={16} /> {importing ? "Importing..." : "Import Products"}</button>
      </form>

      {result && (
        <div className="glass rounded-2xl p-6 mt-5">
          <h3 className="font-semibold mb-3">Result</h3>
          <p className="text-sm text-emerald-brand mb-2">✓ Created {result.created} product(s)</p>
          {result.errors.length > 0 && (
            <div className="text-sm text-red-400">
              <p className="font-semibold mb-1">{result.errors.length} error(s):</p>
              <ul className="space-y-1 text-xs">
                {result.errors.map((e: any, i: number) => <li key={i}>Row {e.row}: {e.error}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

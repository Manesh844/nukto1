import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-md px-5 py-24 text-center">
        <div className="text-7xl mb-3">🧐</div>
        <h1 className="text-3xl font-bold mb-2">404 — Not Found</h1>
        <p className="text-ink-secondary mb-6">We couldn't find what you were looking for.</p>
        <Link href="/" className="btn-primary">Back to Home</Link>
      </section>
    </SiteShell>
  );
}

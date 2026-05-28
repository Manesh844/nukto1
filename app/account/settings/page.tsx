import { redirect } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  const u = getCurrentUser();
  if (!u) redirect("/login?redirect=/account/settings");

  return (
    <SiteShell>
      <section className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="section-title mb-6">Profile Settings</h1>
        <div className="glass rounded-2xl p-6 space-y-4">
          <Field label="Full Name" value={u.fullName} />
          <Field label="Username" value={"@" + u.username} />
          <Field label="Email" value={u.email} />
          <Field label="Phone" value={u.phone} />
          <Field label="Gender" value={u.gender} />
          <Field label="City" value={u.city} />
          <Field label="Member Since" value={new Date(u.createdAt).toLocaleDateString()} />
          <p className="text-xs text-ink-muted pt-2 border-t border-white/10">Profile editing will be enabled when the database is connected. For now, this is a read-only summary.</p>
        </div>
      </section>
    </SiteShell>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 text-sm">
      <div className="text-ink-secondary">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}

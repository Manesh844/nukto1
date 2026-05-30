import { redirect } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const u = await getCurrentUser();
  if (!u) redirect("/login?redirect=/account/settings");

  return (
    <SiteShell>
      <section className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="section-title mb-2">Profile Settings</h1>
        <p className="text-sm text-ink-secondary mb-6">Update your details to get better personalised recommendations.</p>
        <SettingsForm user={{
          id: u.id,
          fullName: u.fullName,
          email: u.email,
          phone: u.phone,
          gender: u.gender,
          city: u.city,
          province: u.province,
          dateOfBirth: u.dateOfBirth?.toISOString().slice(0, 10) || "",
        }} />
      </section>
    </SiteShell>
  );
}

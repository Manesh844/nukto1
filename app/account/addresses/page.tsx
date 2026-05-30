import { redirect } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import AddressesClient from "./AddressesClient";

export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const u = await getCurrentUser();
  if (!u) redirect("/login?redirect=/account/addresses");
  const addresses = await prisma.address.findMany({
    where: { userId: u.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="section-title mb-6">Saved Addresses</h1>
        <AddressesClient initialAddresses={addresses.map(a => ({
          ...a, createdAt: a.createdAt.toISOString(),
        })) as any} />
      </section>
    </SiteShell>
  );
}

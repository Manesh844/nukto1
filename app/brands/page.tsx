import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "Brands" };

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    where: { isActive: true },
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <h1 className="section-title mb-6">Shop by Brand</h1>
        {brands.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center text-ink-secondary">No brands yet.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {brands.map((b) => (
              <Link key={b.id} href={`/brands/${b.slug}`} className="glass rounded-2xl p-5 hover:-translate-y-1 transition text-center">
                {b.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.logoUrl} alt={b.name} className="h-14 mx-auto mb-2 object-contain" />
                ) : (
                  <div className="h-14 grid place-items-center text-3xl">🏷️</div>
                )}
                <div className="font-semibold">{b.name}</div>
                <div className="text-xs text-ink-muted">{b._count.products} product{b._count.products !== 1 && "s"}</div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}

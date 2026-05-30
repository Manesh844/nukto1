import prisma from "@/lib/prisma";
import CouponsClient from "./CouponsClient";

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Coupons</h1>
      <p className="text-sm text-ink-secondary mb-6">{coupons.length} coupon{coupons.length !== 1 && "s"}</p>
      <CouponsClient initialCoupons={coupons.map(c => ({
        ...c,
        startsAt: c.startsAt?.toISOString().slice(0,10) || null,
        expiresAt: c.expiresAt?.toISOString().slice(0,10) || null,
        createdAt: c.createdAt.toISOString(),
      })) as any} />
    </div>
  );
}

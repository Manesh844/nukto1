import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import ProductRow from "@/components/home/ProductRow";
import RecentlyViewed from "@/components/home/RecentlyViewed";
import prisma from "@/lib/prisma";
import { safe } from "@/lib/safe-query";
import { getCurrentUser } from "@/lib/auth";
import { getGuestProducts, getTargetedProducts } from "@/lib/targeting";
import { APP_TAGLINE_EN, APP_TAGLINE_UR } from "@/lib/constants";
import { Truck, ShieldCheck, MessageCircle, RotateCcw } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Every DB call is wrapped — if the database hiccups, the page still renders.
  const user = await safe(() => getCurrentUser(), null as any);
  const categories = await safe(
    () => prisma.category.findMany({ where: { status: "active" }, orderBy: { sortOrder: "asc" } }),
    []
  );
  const heroProducts = await safe(
    () => prisma.product.findMany({
      where: { status: "active" },
      orderBy: [{ isFeatured: "desc" }, { totalSold: "desc" }],
      take: 3,
    }),
    [] as any[]
  );

  return (
    <SiteShell>
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-[1240px] px-5 pt-10 pb-6 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div>
            <div className="eyebrow mb-4">🇵🇰 Made in Pakistan · Free Delivery Nationwide</div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Nukta<span className="text-emerald-brand">.</span>Shop<br />
              <span style={{ background: "linear-gradient(120deg, var(--text-primary), var(--emerald), var(--gold))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                {APP_TAGLINE_EN}
              </span>
            </h1>
            <div className="urdu text-gold-brand text-xl mt-1 mb-5">{APP_TAGLINE_UR}</div>
            <p className="text-ink-secondary text-base md:text-lg max-w-xl leading-7 mb-6">
              Pakistan's smartest shopping platform. Premium products, Nukta Coins wallet, free delivery nationwide.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary">Shop Now →</Link>
              {!user && <Link href="/signup" className="btn-ghost">Create Account</Link>}
            </div>
          </div>
          <div className="relative h-[340px] hidden lg:block">
            {heroProducts.slice(0, 3).map((p: any, i: number) => (
              <Link key={p.id} href={`/products/${p.id}`}
                className={`absolute w-[210px] glass rounded-2xl p-3.5 hover:-translate-y-1 transition ${
                  i === 0 ? "top-2 left-8" : i === 1 ? "top-14 right-2" : "bottom-4 left-20"
                }`}>
                <div className="h-[140px] rounded-xl grid place-items-center text-5xl mb-2.5 overflow-hidden" style={{ background: "var(--bg-elev)" }}>
                  {p.images && p.images.length > 0 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : p.emoji || "📦"}
                </div>
                <div className="text-sm font-semibold line-clamp-1">{p.title}</div>
                <div className="text-emerald-brand font-bold text-sm mt-0.5">Rs. {p.price.toLocaleString("en-PK")}</div>
              </Link>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-[1240px] px-5 grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { I: Truck,         l: "FREE Delivery",   s: "Nationwide, no minimum" },
            { I: ShieldCheck,   l: "Secure Payments", s: "Wallet, EasyPaisa, JazzCash" },
            { I: MessageCircle, l: "24/7 Support",    s: "WhatsApp helpline" },
            { I: RotateCcw,     l: "Easy Returns",    s: "7-day return window" },
          ].map(({ I, l, s }, i) => (
            <div key={i} className="glass flex items-center gap-3 px-4 py-3.5 rounded-2xl">
              <div className="grid h-9 w-9 place-items-center rounded-lg text-emerald-brand" style={{ background: "var(--emerald-bg)" }}><I size={18} /></div>
              <div>
                <div className="text-sm font-semibold">{l}</div>
                <div className="text-xs text-ink-muted">{s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-[1240px] px-5 py-4">
          <div className="flex items-end justify-between mb-4">
            <h2 className="section-title">Shop by Category</h2>
            <Link href="/products" className="text-sm font-semibold text-emerald-brand">All →</Link>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {categories.slice(0, 8).map((c) => (
              <Link key={c.id} href={`/category/${c.slug}`} className="glass text-center py-4 rounded-2xl hover:-translate-y-1 transition">
                <div className="text-3xl mb-1.5">{c.icon}</div>
                <div className="text-xs font-semibold">{c.name}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {user ? <LoggedInRows user={user} /> : <GuestRows />}

      <RecentlyViewed />

      <section className="mx-auto max-w-[1240px] px-5 py-8">
        <div className="rounded-3xl p-8 grid md:grid-cols-[1.4fr_1fr] gap-6 items-center" style={{ background: "linear-gradient(135deg, var(--emerald-bg), var(--gold-bg))", border: "1px solid var(--emerald)" }}>
          <div>
            <div className="eyebrow mb-2" style={{ background: "var(--gold-bg)", color: "var(--gold)", borderColor: "var(--gold)" }}>💎 Nukta Wallet</div>
            <h3 className="text-xl md:text-2xl font-bold mb-2">Top up. Pay instantly. Save more.</h3>
            <p className="text-ink-secondary text-sm mb-4">1 Nukta Coin = 1 PKR. Recharge with EasyPaisa, JazzCash, or USDT.</p>
            <Link href="/account/wallet" className="btn-gold">Open Wallet</Link>
          </div>
          <div className="h-32 w-32 ml-auto rounded-full grid place-items-center font-black text-5xl text-white animate-spinSlow" style={{ background: "radial-gradient(circle at 30% 30%, #fde68a, #F59E0B 60%, #92400e 100%)" }}>🪙</div>
        </div>
      </section>
    </SiteShell>
  );
}

async function GuestRows() {
  const data = await safe(() => getGuestProducts(), { bestSellers: [], topDeals: [], trending: [], budget: [] });
  return (
    <>
      <ProductRow title="🔥 Best Sellers"        products={data.bestSellers} more="/products?sort=popular" />
      <ProductRow title="💰 Top Discount Deals"  products={data.topDeals}    more="/products?sort=discount" />
      <ProductRow title="⚡ Trending Now"        products={data.trending}    more="/products" />
      <ProductRow title="🏷️ Under Rs. 3,000"     products={data.budget}      more="/products?sort=price_asc" />
    </>
  );
}

async function LoggedInRows({ user }: { user: any }) {
  const data = await safe(
    () => getTargetedProducts({
      gender: user.gender, dateOfBirth: user.dateOfBirth,
      city: user.city, province: user.province,
    }),
    { forYou: [], bestSellers: [], topDeals: [], cityPicks: [], genderPicks: [],
      labels: { forYou: "🎯 For You", bestSellers: "🔥 Best Sellers", topDeals: "💰 Top Deals", cityPicks: "📍 Popular", genderPicks: "👥 Picks", ageGroup: "✨" } }
  );
  return (
    <>
      <ProductRow title={data.labels.forYou}       subtitle={`Curated for ${user.fullName.split(" ")[0]} · ${user.city}`} products={data.forYou} />
      <ProductRow title={data.labels.bestSellers}  products={data.bestSellers} />
      <ProductRow title={data.labels.topDeals}     products={data.topDeals} more="/products?sort=discount" />
      <ProductRow title={data.labels.cityPicks}    products={data.cityPicks} />
      <ProductRow title={data.labels.genderPicks}  products={data.genderPicks} />
    </>
  );
}

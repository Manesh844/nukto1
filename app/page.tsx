import Link from "next/link";
import SiteShell from "@/components/layout/SiteShell";
import ProductGrid from "@/components/products/ProductGrid";
import RecentlyViewed from "@/components/home/RecentlyViewed";
import Recommendations from "@/components/home/Recommendations";
import { Products, Categories } from "@/lib/mock-db";
import { APP_TAGLINE_EN, APP_TAGLINE_UR } from "@/lib/constants";
import { Truck, ShieldCheck, MessageCircle, RotateCcw } from "lucide-react";

export const dynamic = "force-dynamic"; // so recommendations can read session

export default function HomePage() {
  const products = Products.list({ status: "active" }).slice(0, 8);
  const categories = Categories.list();

  return (
    <SiteShell>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute -right-32 -top-16 h-[520px] w-[520px] rounded-full bg-emerald-brand/25 blur-3xl pointer-events-none" />
        <div className="mx-auto max-w-[1240px] px-5 pt-14 pb-10 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div>
            <div className="eyebrow mb-4">🇵🇰 Made in Pakistan · Free Delivery Nationwide</div>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Nukta<span className="text-emerald-brand">.</span>Shop
              <br />
              <span className="bg-gradient-to-r from-white via-emerald-brand to-gold-brand bg-clip-text text-transparent">
                {APP_TAGLINE_EN}
              </span>
            </h1>
            <div className="urdu text-gold-brand text-xl mt-1 mb-5">{APP_TAGLINE_UR}</div>
            <p className="text-ink-secondary text-base md:text-lg max-w-xl leading-7 mb-7">
              Pakistan's smartest shopping platform. Shop premium products, pay with Nukta Coins,
              and get free delivery nationwide — no minimum purchase.
            </p>
            <div className="flex gap-3">
              <Link href="/products" className="btn-primary">Shop Now →</Link>
              <Link href="/signup" className="btn-ghost">Create Account</Link>
            </div>
          </div>

          <div className="relative h-[420px] hidden lg:block">
            {[
              { e: "🎧", t: "Wireless Buds Pro", p: "Rs. 4,999", cls: "top-5 left-8 animate-float" },
              { e: "📱", t: "Smartphone X22", p: "Rs. 49,999", cls: "top-16 right-2 animate-float [animation-delay:-2s]" },
              { e: "👟", t: "Runner Sneakers", p: "Rs. 6,499", cls: "bottom-5 left-24 animate-float [animation-delay:-4s]" },
            ].map((c, i) => (
              <div key={i} className={`absolute w-[210px] glass rounded-2xl p-3.5 shadow-[0_20px_60px_rgba(0,0,0,0.4)] ${c.cls}`}>
                <div className="h-[140px] rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 grid place-items-center text-5xl mb-2.5">{c.e}</div>
                <div className="text-sm font-semibold">{c.t}</div>
                <div className="text-emerald-brand font-bold text-sm mt-0.5">{c.p}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-[1240px] px-5 grid grid-cols-2 md:grid-cols-4 gap-3 mb-16">
          {[
            { I: Truck,         l: "FREE Delivery",   s: "Nationwide, no minimum" },
            { I: ShieldCheck,   l: "Secure Payments", s: "Wallet, EasyPaisa, JazzCash" },
            { I: MessageCircle, l: "24/7 Support",    s: "WhatsApp helpline" },
            { I: RotateCcw,     l: "Easy Returns",    s: "7-day return window" },
          ].map(({ I, l, s }, i) => (
            <div key={i} className="glass flex items-center gap-3 px-4 py-3.5 rounded-2xl">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-brand/15 text-emerald-brand"><I size={18} /></div>
              <div>
                <div className="text-sm font-semibold">{l}</div>
                <div className="text-xs text-ink-muted">{s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Personalized (logged-in only) */}
      <Recommendations />

      {/* CATEGORIES */}
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <div className="flex items-end justify-between mb-5">
          <h2 className="section-title">Trending Categories</h2>
          <Link href="/products" className="text-sm font-semibold text-emerald-brand">View all →</Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {categories.slice(0, 6).map(c => (
            <Link key={c.id} href={`/category/${c.slug}`} className="glass text-center py-5 rounded-2xl hover:-translate-y-1 hover:border-emerald-brand/40 hover:bg-emerald-brand/5 transition">
              <div className="text-3xl mb-2">{c.icon}</div>
              <div className="text-sm font-semibold">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <div className="flex items-end justify-between mb-5">
          <h2 className="section-title">Featured Products</h2>
          <Link href="/products" className="text-sm font-semibold text-emerald-brand">See all products →</Link>
        </div>
        <ProductGrid products={products} categories={categories} />
      </section>

      {/* Recently viewed (client-side) */}
      <RecentlyViewed />

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-[1240px] px-5 py-10">
        <h2 className="section-title mb-5">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { n: 1, e: "🛍️", t: "Browse Products",              d: "Explore thousands of curated products from top Pakistani brands and trusted sellers." },
            { n: 2, e: "👛", t: "Pay with Nukta Coins or Cash", d: "Use your Nukta Wallet, EasyPaisa, or JazzCash. 1 Nukta Coin = 1 PKR — simple." },
            { n: 3, e: "🚚", t: "Free Delivery Nationwide",     d: "Every order ships free across Pakistan. Track from dispatch to doorstep." },
          ].map(s => (
            <div key={s.n} className="glass rounded-2xl p-6 relative">
              <div className="absolute -top-3.5 left-5 grid h-9 w-9 place-items-center rounded-lg bg-emerald-brand text-[#06281b] font-extrabold">{s.n}</div>
              <div className="text-4xl mb-3">{s.e}</div>
              <h3 className="text-lg font-semibold mb-1">{s.t}</h3>
              <p className="text-ink-secondary text-sm leading-6">{s.d}</p>
            </div>
          ))}
        </div>

        {/* WALLET PROMO */}
        <div className="mt-12 grid md:grid-cols-[1.4fr_1fr] gap-6 items-center rounded-3xl p-8 md:p-10 border border-emerald-brand/30 bg-gradient-to-br from-emerald-brand/15 to-gold-brand/10 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold-brand/20 blur-3xl" />
          <div className="relative">
            <div className="eyebrow !bg-gold-brand/15 !border-gold-brand/30 !text-gold-brand mb-3">💎 Nukta Wallet</div>
            <h3 className="text-2xl md:text-3xl font-bold mb-2">Top up. Pay instantly. Save more.</h3>
            <p className="text-ink-secondary max-w-xl mb-4">
              Recharge your Nukta Wallet with EasyPaisa, JazzCash, or USDT and shop without re-entering payment details.{" "}
              <strong className="text-gold-brand">1 Nukta Coin = 1 PKR.</strong>
            </p>
            <div className="flex gap-3">
              <Link href="/account/wallet" className="btn-gold">Open Wallet</Link>
              <Link href="/about" className="btn-ghost">Learn more</Link>
            </div>
          </div>
          <div className="ml-auto h-40 w-40 rounded-full grid place-items-center font-black text-5xl text-[#3b2102] shadow-[0_20px_50px_rgba(245,158,11,0.4)] animate-spinSlow"
               style={{ background: "radial-gradient(circle at 30% 30%, #fde68a, #F59E0B 60%, #92400e 100%)" }}>
            🪙
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

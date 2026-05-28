import SiteShell from "@/components/layout/SiteShell";
import { APP_TAGLINE_EN, APP_TAGLINE_UR } from "@/lib/constants";

export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">About Nukta.Shop</h1>
        <p className="urdu text-gold-brand text-xl mb-6">{APP_TAGLINE_UR}</p>
        <div className="glass rounded-2xl p-6 mb-4 text-ink-secondary leading-7">
          <p>Nukta.Shop is a Pakistani-built, mobile-first e-commerce platform. Our mission is simple: make online shopping in Pakistan fast, trusted, and free to deliver — for everyone.</p>
          <p className="mt-3">We pair a clean shopping experience with a homegrown wallet system — <strong className="text-emerald-brand">Nukta Wallet</strong> — so you can pay with coins, EasyPaisa, JazzCash, or USDT, then track every order from dispatch to doorstep.</p>
          <p className="mt-3"><strong className="text-gold-brand">{APP_TAGLINE_EN}</strong> — every click counts.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-3 mt-6">
          <div className="glass rounded-2xl p-5 text-center"><div className="text-3xl mb-2">🚚</div><div className="font-semibold">Free Delivery</div><div className="text-xs text-ink-muted">Nationwide, no minimum</div></div>
          <div className="glass rounded-2xl p-5 text-center"><div className="text-3xl mb-2">🪙</div><div className="font-semibold">Nukta Wallet</div><div className="text-xs text-ink-muted">1 Coin = 1 PKR</div></div>
          <div className="glass rounded-2xl p-5 text-center"><div className="text-3xl mb-2">🛡️</div><div className="font-semibold">Verified Payments</div><div className="text-xs text-ink-muted">Trusted by admin</div></div>
        </div>
      </section>
    </SiteShell>
  );
}

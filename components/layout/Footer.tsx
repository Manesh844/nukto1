import Link from "next/link";
import Logo from "./Logo";
import { HELPLINE_DISPLAY, APP_TAGLINE_UR } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-black/20">
      <div className="mx-auto max-w-[1240px] px-5 pt-12 pb-6">
        <div className="grid md:grid-cols-4 gap-8 mb-6">
          <div className="md:col-span-1">
            <Logo />
            <p className="mt-3 text-sm text-ink-secondary max-w-[300px] leading-6">
              Pakistan's smartest shopping platform. Built for buyers who value speed, trust, and free delivery.
            </p>
            <div className="urdu text-gold-brand mt-2">{APP_TAGLINE_UR}</div>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-ink-secondary mb-3">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-emerald-brand">Home</Link></li>
              <li><Link href="/products" className="hover:text-emerald-brand">Products</Link></li>
              <li><Link href="/about" className="hover:text-emerald-brand">About</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-ink-secondary mb-3">Help</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/support" className="hover:text-emerald-brand">Support</Link></li>
              <li><Link href="/terms" className="hover:text-emerald-brand">Terms &amp; Conditions</Link></li>
              <li><Link href="/account/orders" className="hover:text-emerald-brand">Track Order</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-ink-secondary mb-3">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li><a href={`https://wa.me/9203420286170`} className="hover:text-emerald-brand">WhatsApp: {HELPLINE_DISPLAY}</a></li>
              <li><a href="mailto:support@nukta.shop" className="hover:text-emerald-brand">support@nukta.shop</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/[0.08] pt-5 text-center text-sm text-ink-muted">
          © 2025 Nukta.Shop — All Rights Reserved · Designed with 💚 in Pakistan
        </div>
      </div>
    </footer>
  );
}

import SiteShell from "@/components/layout/SiteShell";
import { HELPLINE_DISPLAY } from "@/lib/constants";
import FAQ from "./FAQ";

export const metadata = { title: "Support" };

export default function SupportPage() {
  const faqs = [
    { q: "How do I place an order?", a: "Browse products, click 'Add to Cart', then 'Checkout'. Enter your delivery details and choose a payment method." },
    { q: "What payment methods are accepted?", a: "We accept Nukta Wallet (instant), EasyPaisa, and JazzCash (with manual verification by admin)." },
    { q: "What is Nukta Wallet and how does it work?", a: "Nukta Wallet is your in-app balance. 1 Nukta Coin = 1 PKR. Top up via EasyPaisa, JazzCash or USDT and shop instantly." },
    { q: "How long does delivery take?", a: "Usually 3-5 working days nationwide. Remote areas may take a little longer." },
    { q: "Is delivery really free?", a: "Yes — every order ships free across Pakistan with no minimum purchase." },
    { q: "How do I deposit money into my Nukta Wallet?", a: "Go to Account → Wallet → Deposit. Send the amount via EasyPaisa/JazzCash/USDT and submit the transaction ID. Admin verifies within hours." },
    { q: "How do I withdraw from my Nukta Wallet?", a: "Account → Wallet → Withdraw. Minimum 500 coins. Choose your method and provide the account/wallet. Processed in 24-48 hrs." },
    { q: "How can I contact support?", a: `WhatsApp us at ${HELPLINE_DISPLAY} or email support@nukta.shop. We respond within 2 hours (9 AM - 11 PM PKT).` },
  ];

  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-5 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold">Need Help? We're Here!</h1>
          <p className="urdu text-gold-brand text-xl mt-2">مدد چاہیے؟ ہم یہاں ہیں!</p>
        </div>

        <h2 className="section-title mb-4">Frequently Asked Questions</h2>
        <FAQ faqs={faqs} />

        <div className="glass rounded-2xl p-6 mt-10">
          <h3 className="font-semibold mb-3">Contact us</h3>
          <ul className="space-y-2 text-sm">
            <li>💬 WhatsApp: <a href="https://wa.me/9203420286170" className="text-emerald-brand font-semibold">{HELPLINE_DISPLAY}</a></li>
            <li>📧 Email: <a href="mailto:support@nukta.shop" className="text-emerald-brand font-semibold">support@nukta.shop</a></li>
          </ul>
          <p className="text-xs text-ink-muted mt-3">Our team typically responds within 2 hours during business hours (9 AM - 11 PM PKT).</p>
        </div>
      </section>
    </SiteShell>
  );
}

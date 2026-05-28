import SiteShell from "@/components/layout/SiteShell";

export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-3xl px-5 py-12 prose prose-invert prose-headings:text-ink-primary prose-p:text-ink-secondary">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Terms &amp; Conditions</h1>
        <p className="text-sm text-ink-muted">Last updated: May 2026</p>

        <Section title="1. Introduction & Acceptance">
          <p>By accessing or using Nukta.Shop ("we", "us", "the platform") you agree to these Terms &amp; Conditions. If you do not agree, please do not use the platform.</p>
        </Section>

        <Section title="2. User Accounts">
          <p>You must provide accurate information when creating an account. You are responsible for keeping your password confidential. We may suspend accounts that violate these terms.</p>
        </Section>

        <Section title="3. Product Listings & Pricing">
          <p>All prices are listed in Pakistani Rupees (PKR) and may change without notice. We do our best to keep product details accurate but errors may occur.</p>
        </Section>

        <Section title="4. Nukta Wallet">
          <p><strong>1 Nukta Coin = 1 PKR.</strong> Deposits are credited after admin verification. Withdrawals are subject to a 500-coin minimum and are processed within 24-48 hours. Deposits are non-refundable except at admin discretion.</p>
          <p className="urdu text-gold-brand">۱ نکتہ کوائن = ۱ روپیہ۔ ڈپازٹ ایڈمن کی تصدیق کے بعد جمع ہوتا ہے۔</p>
        </Section>

        <Section title="5. Advance Payment Policy">
          <p>We require advance payment before dispatching orders. In the past, some orders went undelivered causing losses for our team. Advance payment helps us verify genuine buyers and ship faster.</p>
          <p className="urdu text-gold-brand">آپ کے آرڈر کو محفوظ بنانے کے لیے ہم ایڈوانس پیمنٹ لیتے ہیں۔</p>
        </Section>

        <Section title="6. Delivery">
          <p>Delivery is <strong>FREE on all orders</strong> with no minimum purchase. Estimated delivery time is 3-5 working days nationwide within Pakistan. International shipping is not available.</p>
        </Section>

        <Section title="7. Returns & Refunds">
          <p>You may return a product within <strong>7 days of delivery</strong> if it is unused and in original packaging. Refunds are issued to the original payment method or as Nukta Coins.</p>
        </Section>

        <Section title="8. Privacy & Data Usage">
          <p>We collect only the information needed to operate the platform. We do not sell your data. Read our privacy practices on this page.</p>
        </Section>

        <Section title="9. Prohibited Activities">
          <ul className="list-disc pl-6">
            <li>Fraudulent payments or chargebacks</li>
            <li>Reselling without authorization</li>
            <li>Abusing wallet refund/withdrawal mechanisms</li>
            <li>Attempting to access admin-only areas</li>
          </ul>
        </Section>

        <Section title="10. Limitation of Liability">
          <p>Nukta.Shop is not liable for indirect, incidental or consequential damages arising from use of the platform.</p>
        </Section>

        <Section title="11. Contact">
          <p>For any questions: <a href="mailto:support@nukta.shop" className="text-emerald-brand">support@nukta.shop</a> · WhatsApp <a href="https://wa.me/9203420286170" className="text-emerald-brand">0342-0286170</a></p>
        </Section>
      </article>
    </SiteShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6 my-4">
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <div className="text-sm leading-7 text-ink-secondary">{children}</div>
    </div>
  );
}

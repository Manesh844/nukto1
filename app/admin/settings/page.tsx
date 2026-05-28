export const dynamic = "force-dynamic";

export default function AdminSettings() {
  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Settings</h1>
      <p className="text-sm text-ink-secondary mb-6">Store, payments, and admin configuration.</p>

      <div className="space-y-4">
        <Section title="Store">
          <Row label="Store name" value="Nukta.Shop" />
          <Row label="Tagline" value="Har Click Ka Nukta" />
          <Row label="Contact phone" value="0342-0286170" />
          <Row label="Email" value="support@nukta.shop" />
        </Section>
        <Section title="Payment Accounts">
          <Row label="EasyPaisa" value={process.env.EASYPAISA_ACCOUNT || "0342-0286170"} />
          <Row label="JazzCash"  value={process.env.JAZZCASH_ACCOUNT  || "0342-0286170"} />
          <Row label="USDT (TRC20)" value={process.env.USDT_WALLET_ADDRESS || "TYourUsdtAddressHere"} />
        </Section>
        <Section title="Delivery">
          <Row label="Free delivery" value="All orders — no minimum purchase" />
          <Row label="Estimated time" value="3-5 working days nationwide" />
        </Section>
        <Section title="Admin Credentials">
          <p className="text-xs text-ink-muted">Stored as env vars: <code>ADMIN_USERNAME</code> / <code>ADMIN_PASSWORD</code>. Change them in <code>.env.local</code> and on Vercel.</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="font-semibold mb-3">{title}</h3>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[180px_1fr] gap-3 text-sm">
      <div className="text-ink-secondary">{label}</div>
      <div className="font-semibold break-all">{value}</div>
    </div>
  );
}

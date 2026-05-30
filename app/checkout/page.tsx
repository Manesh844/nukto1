"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import FileUpload from "@/components/common/FileUpload";
import Captcha from "@/components/common/Captcha";
import { useCart } from "@/stores/cartStore";
import { formatPKR } from "@/lib/utils";
import { PK_CITIES, PK_PROVINCES } from "@/lib/constants";
import { CheckCircle2, Wallet, Smartphone, MapPin, Tag, AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

type Method = "nukta_wallet" | "easypaisa" | "jazzcash";
interface Address { id: string; label: string; fullName: string; phone: string; addressLine1: string; addressLine2?: string | null; city: string; province?: string | null; postalCode?: string | null; isDefault: boolean; }

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCart((s) => s.items);
  const subtotal = useCart((s) => s.items.reduce((sum, i) => sum + i.price * i.quantity, 0));
  const clear = useCart((s) => s.clear);

  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddrId, setSelectedAddrId] = useState<string>("new");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [method, setMethod] = useState<Method>("nukta_wallet");
  const [txnId, setTxnId] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [placedId, setPlacedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [del, setDel] = useState({
    name: "", phone: "", address: "", city: "Karachi",
    province: "Sindh", postalCode: "", note: "",
  });

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => {
      if (!d.user) { router.push("/login?redirect=/checkout"); return; }
      setUser(d.user);
      setDel((p) => ({ ...p, name: d.user.fullName, phone: d.user.phone, city: d.user.city || "Karachi", province: d.user.province || "Sindh" }));
      setChecking(false);
      fetch("/api/addresses").then((r) => r.json()).then((d) => {
        if (d.addresses) {
          setAddresses(d.addresses);
          const def = d.addresses.find((a: any) => a.isDefault);
          if (def) {
            setSelectedAddrId(def.id);
            applyAddress(def);
          }
        }
      });
    });
  }, [router]);

  function applyAddress(a: Address) {
    setDel({
      name: a.fullName, phone: a.phone,
      address: a.addressLine1 + (a.addressLine2 ? `, ${a.addressLine2}` : ""),
      city: a.city, province: a.province || "Sindh", postalCode: a.postalCode || "", note: "",
    });
  }

  async function applyCoupon() {
    if (!coupon) return;
    const r = await fetch(`/api/coupons/validate?code=${coupon}&subtotal=${subtotal}`);
    const d = await r.json();
    if (!r.ok) { setDiscount(0); setCouponMsg(d.error); toast.error(d.error); return; }
    setDiscount(d.discount);
    setCouponMsg(`✓ Saved Rs. ${d.discount.toLocaleString("en-PK")}`);
    toast.success(`Coupon applied! Saved Rs. ${d.discount.toLocaleString("en-PK")}`);
  }

  if (checking) return <SiteShell><div className="mx-auto max-w-[1240px] px-5 py-10 text-center text-ink-secondary">Loading...</div></SiteShell>;

  if (user && !user.isEmailVerified) {
    return (
      <SiteShell>
        <section className="mx-auto max-w-xl px-5 py-16 text-center">
          <AlertCircle size={40} className="mx-auto mb-3 text-gold-brand" />
          <h1 className="text-2xl font-bold mb-2">Please verify your email first</h1>
          <p className="text-ink-secondary mb-4">We sent a verification link to <strong>{user.email}</strong>. Check your inbox and spam.</p>
          <button
            onClick={async () => {
              const r = await fetch("/api/auth/resend-verification", {
                method: "POST", headers: { "content-type": "application/json" },
                body: JSON.stringify({ email: user.email }),
              });
              if (r.ok) toast.success("Verification email resent");
              else toast.error("Failed to resend");
            }}
            className="btn-primary"
          >Resend verification email</button>
        </section>
      </SiteShell>
    );
  }

  if (placedId) {
    return (
      <SiteShell>
        <section className="mx-auto max-w-xl px-5 py-16 text-center">
          <div className="mx-auto h-16 w-16 grid place-items-center rounded-full bg-emerald-brand/15 text-emerald-brand mb-4"><CheckCircle2 size={32} /></div>
          <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
          <p className="text-ink-secondary mb-2">Thanks {user?.fullName}. Your order ID is</p>
          <div className="font-mono text-emerald-brand text-lg mb-6">{placedId}</div>
          <p className="text-sm text-ink-secondary mb-6">We've sent a confirmation email. Estimated delivery: 3-5 working days.</p>
          <div className="flex gap-3 justify-center">
            <Link href={`/account/orders`} className="btn-primary">View Orders</Link>
            <Link href="/products" className="btn-ghost">Keep Shopping</Link>
          </div>
        </section>
      </SiteShell>
    );
  }

  if (items.length === 0) {
    return (
      <SiteShell>
        <section className="mx-auto max-w-xl px-5 py-16 text-center">
          <h1 className="text-2xl font-bold mb-2">Nothing to checkout</h1>
          <Link href="/products" className="btn-primary mt-4 inline-flex">Browse Products</Link>
        </section>
      </SiteShell>
    );
  }

  const total = Math.max(0, subtotal - discount);

  async function placeOrder() {
    if ((method === "easypaisa" || method === "jazzcash") && !txnId) return toast.error("Please enter the transaction ID");
    if (!captchaToken) return toast.error("Please complete the captcha");

    setLoading(true);
    try {
      const body = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, price: i.price, title: i.title })),
        subtotal,
        couponCode: discount > 0 ? coupon : undefined,
        paymentMethod: method,
        transactionId: txnId || undefined,
        paymentProofUrl: proofUrl || undefined,
        deliveryName: del.name, deliveryPhone: del.phone, deliveryAddress: del.address,
        deliveryCity: del.city, deliveryProvince: del.province,
        postalCode: del.postalCode || undefined, deliveryNote: del.note || undefined,
        captchaToken,
      };
      const r = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed to place order");
      toast.success("Order placed successfully!");
      clear();
      setPlacedId(data.order.orderNumber);
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  return (
    <SiteShell>
      <section className="mx-auto max-w-[1240px] px-5 pt-10 pb-16">
        <h1 className="section-title mb-2">Checkout</h1>
        <div className="flex gap-2 mb-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`h-1 flex-1 rounded-full ${step >= n ? "bg-emerald-brand" : ""}`} style={step < n ? { background: "var(--border)" } : {}} />
          ))}
        </div>

        <div className="glass rounded-2xl p-4 mb-6 text-center">
          <p className="text-sm"><strong className="text-emerald-brand">🚚 FREE Delivery</strong> on ALL orders — no minimum purchase required!</p>
          <p className="urdu text-sm text-gold-brand mt-1">تمام آرڈرز پر مفت ڈیلیوری — کوئی کم از کم خریداری ضروری نہیں!</p>
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-6">
          <div className="space-y-6">
            <div className="glass rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">1. Delivery</h3>

              {addresses.length > 0 && (
                <div className="space-y-2 mb-4">
                  {addresses.map((a) => (
                    <label key={a.id} className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer ${selectedAddrId === a.id ? "border-emerald-brand bg-emerald-brand/5" : ""}`} style={selectedAddrId !== a.id ? { borderColor: "var(--border)" } : {}}>
                      <input type="radio" name="addr" checked={selectedAddrId === a.id} onChange={() => { setSelectedAddrId(a.id); applyAddress(a); }} className="mt-1" />
                      <div className="text-sm">
                        <div className="font-semibold flex items-center gap-2">
                          <MapPin size={13} /> {a.label}
                          {a.isDefault && <span className="px-1.5 py-0.5 rounded text-[10px] text-emerald-brand" style={{ background: "var(--emerald-bg)" }}>Default</span>}
                        </div>
                        <div>{a.fullName} · {a.phone}</div>
                        <div className="text-ink-muted">{a.addressLine1}, {a.city}</div>
                      </div>
                    </label>
                  ))}
                  <label className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer text-sm ${selectedAddrId === "new" ? "border-emerald-brand bg-emerald-brand/5" : ""}`} style={selectedAddrId !== "new" ? { borderColor: "var(--border)" } : {}}>
                    <input type="radio" name="addr" checked={selectedAddrId === "new"} onChange={() => setSelectedAddrId("new")} /> Use new address (below)
                  </label>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div><label className="label">Full Name *</label><input className="input" value={del.name} onChange={(e) => setDel({ ...del, name: e.target.value })} /></div>
                <div><label className="label">Phone *</label><input className="input" value={del.phone} onChange={(e) => setDel({ ...del, phone: e.target.value })} /></div>
                <div className="md:col-span-2"><label className="label">Address *</label><textarea className="input min-h-[80px]" value={del.address} onChange={(e) => setDel({ ...del, address: e.target.value })} /></div>
                <div><label className="label">City *</label><select className="input" value={del.city} onChange={(e) => setDel({ ...del, city: e.target.value })}>{PK_CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
                <div><label className="label">Province *</label><select className="input" value={del.province} onChange={(e) => setDel({ ...del, province: e.target.value })}>{PK_PROVINCES.map((p) => <option key={p}>{p}</option>)}</select></div>
                <div><label className="label">Postal Code</label><input className="input" value={del.postalCode} onChange={(e) => setDel({ ...del, postalCode: e.target.value })} /></div>
                <div className="md:col-span-2"><label className="label">Delivery Note</label><textarea className="input min-h-[60px]" value={del.note} onChange={(e) => setDel({ ...del, note: e.target.value })} /></div>
              </div>
              <button onClick={() => { if (!del.name || !del.phone || !del.address) return toast.error("Please fill required fields"); setStep(2); }} className="btn-primary mt-4">Continue to Payment →</button>
            </div>

            {step >= 2 && (
              <div className="glass rounded-2xl p-6">
                <h3 className="text-lg font-semibold mb-4">2. Payment</h3>
                <div className="space-y-3">
                  {[
                    { v: "nukta_wallet", I: Wallet,     l: "Nukta Wallet",  s: `Balance: ${formatPKR(user?.walletBalance || 0)}` },
                    { v: "easypaisa",    I: Smartphone, l: "EasyPaisa",     s: "Send to 0342-0286170 then enter txn ID" },
                    { v: "jazzcash",     I: Smartphone, l: "JazzCash",      s: "Send to 0342-0286170 then enter txn ID" },
                  ].map((p) => (
                    <label key={p.v} className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer ${method === p.v ? "border-emerald-brand bg-emerald-brand/5" : ""}`} style={method !== p.v ? { borderColor: "var(--border)" } : {}}>
                      <input type="radio" name="pm" checked={method === p.v} onChange={() => setMethod(p.v as Method)} />
                      <p.I size={20} className="text-emerald-brand" />
                      <div className="flex-1">
                        <div className="font-semibold">{p.l}</div>
                        <div className="text-xs text-ink-secondary">{p.s}</div>
                      </div>
                    </label>
                  ))}
                </div>
                {(method === "easypaisa" || method === "jazzcash") && (
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="label">Transaction ID *</label>
                      <input className="input" value={txnId} onChange={(e) => setTxnId(e.target.value)} placeholder="e.g. TX123456789" />
                      <p className="text-xs text-ink-muted mt-1">Send <strong className="text-emerald-brand">{formatPKR(total)}</strong> to <strong>0342-0286170</strong></p>
                    </div>
                    <div>
                      <label className="label">Payment Screenshot (recommended)</label>
                      <FileUpload onUpload={setProofUrl} label="Upload screenshot" />
                    </div>
                  </div>
                )}
                {method === "nukta_wallet" && user?.walletBalance < total && (
                  <div className="mt-3 rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-sm text-red-300">
                    Insufficient wallet balance. <Link href="/account/wallet" className="underline font-semibold">Top up</Link>
                  </div>
                )}
                <button onClick={() => setStep(3)} className="btn-primary mt-4">Continue to Review →</button>
              </div>
            )}

            {step >= 3 && (
              <div className="glass rounded-2xl p-6">
                <h3 className="text-lg font-semibold mb-4">3. Review &amp; Place Order</h3>
                <div className="space-y-2 text-sm mb-4">
                  <div><span className="text-ink-secondary">Deliver to:</span> {del.name}, {del.address}, {del.city}</div>
                  <div><span className="text-ink-secondary">Phone:</span> {del.phone}</div>
                  <div><span className="text-ink-secondary">Payment:</span> {method.replace("_", " ")}</div>
                  {discount > 0 && <div className="text-emerald-brand"><span>Coupon:</span> {coupon} − Rs. {discount.toLocaleString("en-PK")}</div>}
                </div>

                <div className="rounded-2xl border border-gold-brand/30 bg-gold-brand/10 p-5 mb-4 text-sm">
                  <p className="font-semibold mb-2">⚠️ Why Advance Payment?</p>
                  <p className="text-ink-secondary leading-6 mb-3">To ensure a smooth and trusted shopping experience, we require advance payment before dispatching your order.</p>
                  <p className="urdu text-gold-brand text-base mb-1">⚠️ ایڈوانس پیمنٹ کیوں ضروری ہے؟</p>
                  <p className="urdu text-ink-secondary leading-8">آپ کے آرڈر کو محفوظ بنانے کے لیے ہم ایڈوانس پیمنٹ لیتے ہیں۔</p>
                </div>

                <Captcha onVerify={setCaptchaToken} />
                <button onClick={placeOrder} disabled={loading} className="btn-primary w-full mt-4">{loading ? "Placing order..." : "Place Order"}</button>
              </div>
            )}
          </div>

          <aside className="glass rounded-2xl p-5 h-fit lg:sticky lg:top-24">
            <h3 className="font-semibold mb-3">Order Summary</h3>
            <div className="space-y-2 mb-4 max-h-[260px] overflow-auto">
              {items.map((it) => (
                <div key={it.productId} className="flex justify-between text-sm">
                  <span className="truncate mr-2">{it.emoji} {it.title} × {it.quantity}</span>
                  <span className="font-semibold">{formatPKR(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 mb-3">
              <label className="label flex items-center gap-1"><Tag size={12} /> Coupon code</label>
              <div className="flex gap-2">
                <input className="input text-sm uppercase" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="SAVE20" />
                <button type="button" onClick={applyCoupon} className="px-3 py-2 rounded-lg text-xs font-semibold text-emerald-brand" style={{ background: "var(--emerald-bg)" }}>Apply</button>
              </div>
              {couponMsg && <div className="text-xs mt-1 text-emerald-brand">{couponMsg}</div>}
            </div>

            <div className="border-t pt-3 space-y-1.5 text-sm" style={{ borderColor: "var(--border)" }}>
              <div className="flex justify-between"><span className="text-ink-secondary">Subtotal</span><span>{formatPKR(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-emerald-brand"><span>Discount</span><span>− {formatPKR(discount)}</span></div>}
              <div className="flex justify-between"><span className="text-ink-secondary">Delivery</span><span className="text-emerald-brand font-semibold">FREE 🎉</span></div>
              <div className="flex justify-between text-base font-bold pt-2 border-t" style={{ borderColor: "var(--border)" }}><span>Total</span><span className="text-emerald-brand">{formatPKR(total)}</span></div>
            </div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}

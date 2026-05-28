"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownToLine, ArrowUpFromLine, X } from "lucide-react";
import { toast } from "sonner";
import FileUpload from "@/components/common/FileUpload";

type Modal = null | "deposit" | "withdraw";

export default function WalletActions() {
  const [modal, setModal] = useState<Modal>(null);
  const router = useRouter();

  return (
    <div className="grid grid-cols-2 gap-3">
      <button onClick={() => setModal("deposit")} className="glass rounded-2xl p-6 hover:border-emerald-brand/40 transition text-left">
        <div className="h-10 w-10 rounded-lg bg-emerald-brand/15 text-emerald-brand grid place-items-center mb-3"><ArrowDownToLine size={20} /></div>
        <div className="font-semibold">Deposit</div>
        <div className="text-xs text-ink-secondary">Top up wallet</div>
      </button>
      <button onClick={() => setModal("withdraw")} className="glass rounded-2xl p-6 hover:border-gold-brand/40 transition text-left">
        <div className="h-10 w-10 rounded-lg bg-gold-brand/15 text-gold-brand grid place-items-center mb-3"><ArrowUpFromLine size={20} /></div>
        <div className="font-semibold">Withdraw</div>
        <div className="text-xs text-ink-secondary">Cash out coins</div>
      </button>

      {modal && (
        <div onClick={() => setModal(null)} className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModal(null)} className="absolute top-3 right-3 text-ink-muted hover:text-ink-primary"><X size={18} /></button>
            {modal === "deposit"
              ? <DepositForm onDone={() => { setModal(null); router.refresh(); }} />
              : <WithdrawForm onDone={() => { setModal(null); router.refresh(); }} />}
          </div>
        </div>
      )}
    </div>
  );
}

function DepositForm({ onDone }: { onDone: () => void }) {
  const [amount, setAmount] = useState(500);
  const [method, setMethod] = useState<"easypaisa" | "jazzcash" | "usdt">("easypaisa");
  const [ref, setRef] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (amount < 100) return toast.error("Minimum deposit is Rs. 100");
    if (!ref) return toast.error("Enter a transaction reference");
    setLoading(true);
    try {
      const r = await fetch("/api/wallet/deposit", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ amount, method, transactionRef: ref, proofUrl }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("Deposit submitted — awaiting admin approval");
      onDone();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit}>
      <h3 className="text-lg font-bold mb-1">Deposit to Nukta Wallet</h3>
      <p className="text-xs text-ink-secondary mb-4">Minimum Rs. 100. Funds credited after admin verifies.</p>
      <label className="label">Amount (PKR)</label>
      <input className="input mb-3" type="number" min={100} value={amount} onChange={(e) => setAmount(parseInt(e.target.value || "0"))} />
      <label className="label">Method</label>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {(["easypaisa", "jazzcash", "usdt"] as const).map((m) => (
          <button type="button" key={m} onClick={() => setMethod(m)} className={`rounded-lg border px-3 py-2 text-sm capitalize ${method === m ? "border-emerald-brand bg-emerald-brand/10 text-emerald-brand" : "border-white/10 hover:border-white/20"}`}>{m}</button>
        ))}
      </div>
      <div className="rounded-lg bg-white/[0.04] border border-white/10 p-3 text-xs text-ink-secondary mb-3">
        {method === "easypaisa" && <>Send Rs. {amount} to <strong className="text-ink-primary">EasyPaisa 0342-0286170</strong> then paste the Transaction ID.</>}
        {method === "jazzcash" && <>Send Rs. {amount} to <strong className="text-ink-primary">JazzCash 0342-0286170</strong> then paste the Transaction ID.</>}
        {method === "usdt" && <>Send equivalent USDT to <strong className="text-ink-primary break-all">TYourUsdtAddressHere</strong> (TRC20) then paste the TxHash.</>}
      </div>
      <label className="label">Transaction ID / Reference</label>
      <input className="input mb-3" value={ref} onChange={(e) => setRef(e.target.value)} required />
      <label className="label">Payment Screenshot (optional)</label>
      <div className="mb-4">
        <FileUpload onUpload={setProofUrl} label="Upload screenshot" />
      </div>
      <button disabled={loading} className="btn-primary w-full">{loading ? "Submitting..." : "Submit Deposit"}</button>
    </form>
  );
}

function WithdrawForm({ onDone }: { onDone: () => void }) {
  const [amount, setAmount] = useState(500);
  const [method, setMethod] = useState<"easypaisa" | "jazzcash" | "usdt">("easypaisa");
  const [acc, setAcc] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (amount < 500) return toast.error("Minimum withdrawal is 500 coins");
    if (!acc) return toast.error("Enter your account/wallet");
    setLoading(true);
    try {
      const r = await fetch("/api/wallet/withdraw", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ amount, method, accountNumber: acc }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("Withdrawal submitted — awaiting admin approval");
      onDone();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit}>
      <h3 className="text-lg font-bold mb-1">Withdraw Nukta Coins</h3>
      <p className="text-xs text-ink-secondary mb-4">Minimum 500 coins. Processed in 24-48 hrs.</p>
      <label className="label">Amount (coins)</label>
      <input className="input mb-3" type="number" min={500} value={amount} onChange={(e) => setAmount(parseInt(e.target.value || "0"))} />
      <label className="label">Method</label>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {(["easypaisa", "jazzcash", "usdt"] as const).map((m) => (
          <button type="button" key={m} onClick={() => setMethod(m)} className={`rounded-lg border px-3 py-2 text-sm capitalize ${method === m ? "border-gold-brand bg-gold-brand/10 text-gold-brand" : "border-white/10 hover:border-white/20"}`}>{m}</button>
        ))}
      </div>
      <label className="label">{method === "usdt" ? "USDT Wallet Address (TRC20)" : "Account Number"}</label>
      <input className="input mb-4" value={acc} onChange={(e) => setAcc(e.target.value)} required />
      <button disabled={loading} className="btn-gold w-full">{loading ? "Submitting..." : "Submit Withdrawal"}</button>
    </form>
  );
}

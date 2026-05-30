"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, User as UserIcon, Heart, LogOut, Package, Wallet, Menu, MapPin, Award } from "lucide-react";
import Logo from "./Logo";
import SearchBar from "./SearchBar";
import ThemeToggle from "./ThemeToggle";
import LangToggle from "./LangToggle";
import { useCart } from "@/stores/cartStore";
import { useWishlist } from "@/stores/wishlistStore";

export default function Header() {
  const router = useRouter();
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const wishCount = useWishlist((s) => s.items.length);
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<{ fullName: string; username: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => { if (d.user) setUser(d.user); }).catch(() => {});
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null); setMenuOpen(false);
    router.push("/"); router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur-xl" style={{ borderColor: "var(--border)", background: "var(--header-bg)" }}>
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="flex items-center gap-3 py-3.5">
          <button onClick={() => setMobileNavOpen(o => !o)} className="md:hidden grid h-10 w-10 place-items-center rounded-xl border" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
            <Menu size={18} />
          </button>
          <Logo />
          <nav className="ml-3 hidden md:flex gap-5 text-sm text-ink-secondary">
            <Link href="/" className="hover:text-ink-primary">Home</Link>
            <Link href="/products" className="hover:text-ink-primary">Products</Link>
            <Link href="/brands" className="hover:text-ink-primary">Brands</Link>
            <Link href="/support" className="hover:text-ink-primary">Support</Link>
          </nav>

          <SearchBar />

          <div className="flex items-center gap-1.5 ml-auto">
            <LangToggle />
            <ThemeToggle compact />
            <Link href="/account/wishlist" className="relative hidden sm:grid h-10 w-10 place-items-center rounded-xl border" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
              <Heart size={18} />
              {mounted && wishCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-red-500 text-white text-[11px] font-bold">{wishCount}</span>
              )}
            </Link>
            <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-xl border" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
              <ShoppingCart size={18} />
              {mounted && count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-emerald-brand text-white text-[11px] font-bold animate-bounceY">{count}</span>
              )}
            </Link>
            {mounted && count > 0 && (
              <Link href="/checkout" className="btn-primary hidden sm:inline-flex">Checkout</Link>
            )}
            <div className="relative">
              <button onClick={() => setMenuOpen(o => !o)} className="grid h-10 w-10 place-items-center rounded-xl border" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
                <UserIcon size={18} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl shadow-2xl overflow-hidden z-50" style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
                  {user ? (
                    <>
                      <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
                        <div className="text-sm font-semibold">{user.fullName}</div>
                        <div className="text-xs text-ink-muted">@{user.username}</div>
                      </div>
                      <Link href="/account" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:opacity-70" onClick={() => setMenuOpen(false)}><UserIcon size={15}/> Profile</Link>
                      <Link href="/account/orders" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:opacity-70" onClick={() => setMenuOpen(false)}><Package size={15}/> Orders</Link>
                      <Link href="/account/addresses" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:opacity-70" onClick={() => setMenuOpen(false)}><MapPin size={15}/> Addresses</Link>
                      <Link href="/account/wishlist" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:opacity-70" onClick={() => setMenuOpen(false)}><Heart size={15}/> Wishlist</Link>
                      <Link href="/account/wallet" className="flex items-center gap-2 px-4 py-2.5 text-sm hover:opacity-70" onClick={() => setMenuOpen(false)}><Wallet size={15}/> Nukta Wallet</Link>
                      <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:opacity-70 text-left text-red-400"><LogOut size={15}/> Logout</button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" className="block px-4 py-2.5 text-sm hover:opacity-70" onClick={() => setMenuOpen(false)}>Log in</Link>
                      <Link href="/signup" className="block px-4 py-2.5 text-sm hover:opacity-70" onClick={() => setMenuOpen(false)}>Create account</Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {mobileNavOpen && (
          <nav className="md:hidden border-t py-3 flex flex-col gap-1" style={{ borderColor: "var(--border)" }}>
            <Link href="/" className="px-2 py-2 text-sm hover:opacity-70 rounded-lg" onClick={() => setMobileNavOpen(false)}>Home</Link>
            <Link href="/products" className="px-2 py-2 text-sm hover:opacity-70 rounded-lg" onClick={() => setMobileNavOpen(false)}>Products</Link>
            <Link href="/brands" className="px-2 py-2 text-sm hover:opacity-70 rounded-lg" onClick={() => setMobileNavOpen(false)}>Brands</Link>
            <Link href="/account/wishlist" className="px-2 py-2 text-sm hover:opacity-70 rounded-lg" onClick={() => setMobileNavOpen(false)}>Wishlist</Link>
            <Link href="/support" className="px-2 py-2 text-sm hover:opacity-70 rounded-lg" onClick={() => setMobileNavOpen(false)}>Support</Link>
            <div className="px-2 pt-2 flex gap-2"><ThemeToggle /><LangToggle /></div>
          </nav>
        )}
      </div>
    </header>
  );
}

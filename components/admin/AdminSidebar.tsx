"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, Package, FolderTree, DollarSign, ShoppingCart, Truck, Wallet, Settings, LogOut, Target, Tag, Star, RefreshCw, Award, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin",                  label: "Dashboard",   I: LayoutDashboard },
  { href: "/admin/users",            label: "Users",       I: Users },
  { href: "/admin/products",         label: "Products",    I: Package },
  { href: "/admin/products/import",  label: "CSV Import",  I: Upload },
  { href: "/admin/categories",       label: "Categories",  I: FolderTree },
  { href: "/admin/brands",           label: "Brands",      I: Award },
  { href: "/admin/targeting",        label: "🎯 Targeting", I: Target },
  { href: "/admin/coupons",          label: "Coupons",     I: Tag },
  { href: "/admin/pricing",          label: "Pricing",     I: DollarSign },
  { href: "/admin/orders",           label: "Orders",      I: ShoppingCart },
  { href: "/admin/returns",          label: "Returns",     I: RefreshCw },
  { href: "/admin/reviews",          label: "Reviews",     I: Star },
  { href: "/admin/delivery",         label: "Delivery",    I: Truck },
  { href: "/admin/wallet",           label: "Wallet",      I: Wallet },
  { href: "/admin/settings",         label: "Settings",    I: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/admin-login", { method: "DELETE" });
    router.push("/admin");
    router.refresh();
  }

  return (
    <aside className="w-60 shrink-0 border-r sticky top-0 h-screen flex flex-col" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
      <div className="p-5 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-1 font-extrabold text-lg">
          <span>nukta</span><span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-emerald-brand shadow-[0_0_18px_#10B981]" />
          <span className="ml-2 text-xs uppercase tracking-widest text-emerald-brand font-bold">admin</span>
        </div>
      </div>
      <nav className="flex-1 p-3 overflow-auto">
        {items.map(it => {
          const active = pathname === it.href || (it.href !== "/admin" && pathname.startsWith(it.href));
          return (
            <Link key={it.href} href={it.href} className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-0.5 transition",
              active ? "text-emerald-brand font-semibold" : "text-ink-secondary hover:opacity-70"
            )} style={active ? { background: "var(--emerald-bg)" } : {}}>
              <it.I size={16} /> {it.label}
            </Link>
          );
        })}
      </nav>
      <button onClick={logout} className="m-3 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10">
        <LogOut size={17} /> Logout
      </button>
    </aside>
  );
}

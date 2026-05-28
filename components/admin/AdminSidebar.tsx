"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, Package, FolderTree, DollarSign, ShoppingCart, Truck, Wallet, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin",            label: "Dashboard",         I: LayoutDashboard },
  { href: "/admin/users",      label: "Users",             I: Users },
  { href: "/admin/products",   label: "Products",          I: Package },
  { href: "/admin/categories", label: "Categories",        I: FolderTree },
  { href: "/admin/pricing",    label: "Pricing",           I: DollarSign },
  { href: "/admin/orders",     label: "Orders",            I: ShoppingCart },
  { href: "/admin/delivery",   label: "Delivery",          I: Truck },
  { href: "/admin/wallet",     label: "Wallet Management", I: Wallet },
  { href: "/admin/settings",   label: "Settings",          I: Settings },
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
    <aside className="w-64 shrink-0 border-r border-white/[0.06] bg-[#0a0a1a]/80 backdrop-blur sticky top-0 h-screen flex flex-col">
      <div className="p-5 border-b border-white/[0.06]">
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
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition",
              active ? "bg-emerald-brand/15 text-emerald-brand font-semibold" : "text-ink-secondary hover:bg-white/5 hover:text-ink-primary"
            )}>
              <it.I size={17} /> {it.label}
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

import { isAdminAuthed } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoginGate from "./AdminLoginGate";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin · Nukta",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isAdminAuthed()) {
    return <AdminLoginGate />;
  }
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

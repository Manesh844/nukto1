import prisma from "@/lib/prisma";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Users</h1>
      <p className="text-sm text-ink-secondary mb-6">{users.length} registered user{users.length !== 1 && "s"}</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: "var(--bg-elev)" }} className="text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Wallet</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-ink-muted">No users yet.</td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                  <td className="px-4 py-3"><div className="font-semibold">{u.fullName}</div><div className="text-xs text-ink-muted">@{u.username}</div></td>
                  <td className="px-4 py-3"><div>{u.email}</div><div className="text-xs text-ink-muted">{u.phone}</div></td>
                  <td className="px-4 py-3">{u.gender}</td>
                  <td className="px-4 py-3">{u.city}</td>
                  <td className="px-4 py-3 text-xs">{formatDate(u.createdAt.toISOString())}</td>
                  <td className="px-4 py-3">{u._count.orders}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-brand">{formatPKR(u.walletBalance)}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-md text-xs ${u.role === "admin" ? "text-gold-brand" : "text-ink-secondary"}`} style={{ background: u.role === "admin" ? "var(--gold-bg)" : "var(--bg-elev)" }}>{u.role}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-md text-xs ${u.status === "active" ? "text-emerald-brand" : "text-red-400"}`} style={{ background: u.status === "active" ? "var(--emerald-bg)" : "rgba(239,68,68,0.12)" }}>{u.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

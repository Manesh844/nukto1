import { Users, Orders } from "@/lib/mock-db";
import { formatPKR, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function AdminUsers() {
  const users = Users.list();
  const orderCount = (uid: string) => Orders.list({ userId: uid }).length;

  return (
    <div className="p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-1">Users</h1>
      <p className="text-sm text-ink-secondary mb-6">{users.length} registered user{users.length !== 1 && "s"}</p>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase text-ink-muted text-left">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Wallet</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-ink-muted">No users yet. Create one from /signup.</td></tr>
              ) : users.map(u => (
                <tr key={u.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><div className="font-semibold">{u.fullName}</div><div className="text-xs text-ink-muted">@{u.username}</div></td>
                  <td className="px-4 py-3"><div>{u.email}</div><div className="text-xs text-ink-muted">{u.phone}</div></td>
                  <td className="px-4 py-3">{u.gender}</td>
                  <td className="px-4 py-3">{u.city}</td>
                  <td className="px-4 py-3 text-xs">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">{orderCount(u.id)}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-brand">{formatPKR(u.walletBalance)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-xs ${u.status === "active" ? "bg-emerald-brand/15 text-emerald-brand" : "bg-red-500/15 text-red-300"}`}>{u.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

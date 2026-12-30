import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const me = await requireUser();
  if (me.role !== "admin") redirect("/home");

  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const [totalUsers, newUsers24h, totalPosts, totalCommunities, openReports, recentUsers, recentReports] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: since } } }),
    prisma.post.count(),
    prisma.community.count(),
    prisma.report.count({ where: { status: "open" } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { profile: true } }),
    prisma.report.findMany({
      where: { status: "open" },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { reporter: true },
    }),
  ]);

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      <h1 className="font-display text-2xl font-bold">Admin</h1>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Users" value={totalUsers} />
        <Stat label="New in 24h" value={newUsers24h} />
        <Stat label="Posts" value={totalPosts} />
        <Stat label="Communities" value={totalCommunities} />
        <Stat label="Open reports" value={openReports} />
      </section>

      <section>
        <h2 className="text-sm font-semibold text-fg-muted mb-3">Recent signups</h2>
        <div className="rounded-2xl bg-bg-card hairline shadow-card divide-y divide-border-subtle">
          {recentUsers.map(u => (
            <div key={u.id} className="p-3 flex items-center justify-between">
              <Link href={`/u/${u.username}`} className="hover:underline">{u.profile?.displayName ?? u.username}</Link>
              <div className="text-xs text-fg-dim">{u.createdAt.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-fg-muted mb-3">Open reports</h2>
        <div className="rounded-2xl bg-bg-card hairline shadow-card divide-y divide-border-subtle">
          {recentReports.length === 0 && <div className="p-6 text-center text-sm text-fg-muted">No open reports. 🎉</div>}
          {recentReports.map(r => (
            <div key={r.id} className="p-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium">{r.entityType}</span>
                <span className="text-fg-dim">#{r.entityId.slice(0, 8)}</span>
                <span className="text-fg-dim ml-auto">{r.createdAt.toLocaleString()}</span>
              </div>
              <div className="text-fg-muted">reason: {r.reason}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-bg-card hairline shadow-card p-4">
      <div className="text-xs text-fg-muted">{label}</div>
      <div className="font-display text-2xl font-bold mt-1">{value}</div>
    </div>
  );
}

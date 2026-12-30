import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Avatar, Badge } from "@/components/ui/Card";
import Link from "next/link";
import { SquadForm } from "./SquadForm";

export const dynamic = "force-dynamic";

export default async function SquadPage() {
  const me = await requireUser();
  const [requests, games] = await Promise.all([
    prisma.squadRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        author: { include: { profile: true } },
        game: true,
      },
    }),
    prisma.game.findMany({ orderBy: { title: "asc" } }),
  ]);

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Squad Finder</h1>
        <p className="text-sm text-fg-muted mt-1">Post what you&rsquo;re queueing. Find people on your wavelength.</p>
      </div>

      <SquadForm games={games.map(g => ({ id: g.id, title: g.title }))} />

      <div className="space-y-3">
        {requests.length === 0 ? (
          <div className="rounded-2xl bg-bg-card hairline shadow-card p-10 text-center text-fg-muted">
            No open squads. Be the first to post one.
          </div>
        ) : requests.map(r => (
          <div key={r.id} className="rounded-2xl bg-bg-card hairline shadow-card p-4">
            <div className="flex items-start gap-3">
              <Link href={`/u/${r.author.username}`}>
                <Avatar src={r.author.profile?.avatarUrl ?? null} alt={r.author.profile?.displayName ?? r.author.username} size={40} />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={`/u/${r.author.username}`} className="font-semibold hover:underline">
                    {r.author.profile?.displayName ?? r.author.username}
                  </Link>
                  {r.game && <Badge tone="accent">{r.game.title}</Badge>}
                  {r.platform && <Badge>{r.platform}</Badge>}
                  {r.region && <Badge>{r.region}</Badge>}
                  {r.rank && <Badge tone="warning">{r.rank}</Badge>}
                </div>
                <div className="text-xs text-fg-dim mt-0.5">team size {r.teamSize} · posted {relTime(r.createdAt)}</div>
                {r.note && <p className="mt-2 text-sm text-fg">{r.note}</p>}
              </div>
              {r.authorId !== me.id && (
                <Link href={`/messages/new?to=${r.author.username}`} className="rounded-xl bg-accent text-white px-3 py-1.5 text-xs font-medium hover:bg-accent-hover">
                  Message
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function relTime(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return d.toLocaleDateString();
}

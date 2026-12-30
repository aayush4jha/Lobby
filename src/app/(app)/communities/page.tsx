import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Badge } from "@/components/ui/Card";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CommunitiesPage() {
  const me = await requireUser();
  const [mine, all] = await Promise.all([
    prisma.communityMember.findMany({
      where: { userId: me.id },
      include: { community: { include: { _count: { select: { members: true, posts: true } }, game: true } } },
      orderBy: { joinedAt: "desc" },
    }),
    prisma.community.findMany({
      include: { _count: { select: { members: true, posts: true } }, game: true },
      orderBy: { createdAt: "desc" },
      take: 24,
    }),
  ]);
  const mineIds = new Set(mine.map(m => m.community.id));

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Communities</h1>
        <Link href="/communities/new" className="inline-flex items-center gap-2 rounded-xl bg-accent text-white px-3 py-2 text-sm font-medium hover:bg-accent-hover">
          <Plus size={16} /> Create community
        </Link>
      </header>

      {mine.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-fg-muted mb-3">Your communities</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {mine.map(m => <CommunityCard key={m.community.id} c={m.community} joined />)}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold text-fg-muted mb-3">Discover</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {all.filter(c => !mineIds.has(c.id)).map(c => <CommunityCard key={c.id} c={c} joined={false} />)}
        </div>
      </section>
    </div>
  );
}

function CommunityCard({
  c,
  joined,
}: {
  c: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    coverUrl: string | null;
    iconUrl: string | null;
    game: { title: string } | null;
    _count: { members: number; posts: number };
  };
  joined: boolean;
}) {
  return (
    <Link href={`/c/${c.slug}`} className="block rounded-2xl bg-bg-card hairline shadow-card overflow-hidden hover:bg-bg-hover transition-colors">
      {c.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={c.coverUrl} alt="" className="w-full h-24 object-cover" />
      )}
      <div className="p-4 flex items-start gap-3">
        {c.iconUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.iconUrl} alt="" className="w-10 h-10 rounded-lg object-cover -mt-8 ring-4 ring-bg-card" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="font-semibold truncate">{c.name}</div>
            {c.game && <Badge tone="accent">{c.game.title}</Badge>}
            {joined && <Badge tone="success">Joined</Badge>}
          </div>
          <div className="text-xs text-fg-dim mt-0.5">c/{c.slug} · {c._count.members} members · {c._count.posts} posts</div>
          {c.description && <p className="text-sm text-fg-muted mt-2 line-clamp-2">{c.description}</p>}
        </div>
      </div>
    </Link>
  );
}

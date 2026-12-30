import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { GameCover, CornerBrackets } from "@/components/ui/GameCover";
import { themeFor } from "@/lib/gameThemes";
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
      orderBy: { members: { _count: "desc" } },
      take: 24,
    }),
  ]);
  const mineIds = new Set(mine.map(m => m.community.id));

  return (
    <div className="pb-20 lg:pb-6 space-y-8">
      <header className="flex items-end justify-between">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-accent">// Lobbies</div>
          <h1 className="font-display text-3xl font-black mt-1">Communities</h1>
        </div>
        <Link href="/communities/new" className="inline-flex items-center gap-2 rounded-xl bg-accent text-white px-3 py-2 text-sm font-medium hover:bg-accent-hover">
          <Plus size={16} /> Create
        </Link>
      </header>

      {mine.length > 0 && (
        <section>
          <div className="text-xs font-mono uppercase tracking-widest text-fg-muted mb-3">// You're in</div>
          <div className="grid sm:grid-cols-2 gap-3">
            {mine.map(m => <CommunityCard key={m.community.id} c={m.community} joined />)}
          </div>
        </section>
      )}

      <section>
        <div className="text-xs font-mono uppercase tracking-widest text-fg-muted mb-3">// Discover</div>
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
    game: { slug: string; title: string } | null;
    _count: { members: number; posts: number };
  };
  joined: boolean;
}) {
  const t = themeFor(c.game?.slug ?? null);
  const accent = t?.accent ?? "#7C5CFF";
  return (
    <Link href={`/c/${c.slug}`} className="group relative block overflow-hidden rounded-2xl hairline shadow-card">
      <div className="aspect-[16/7]">
        <GameCover theme={t} variant="hero" />
      </div>
      <CornerBrackets color={accent} />
      <div className="absolute inset-0 flex items-end p-4">
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: accent }}>// c/{c.slug}</div>
          <div className="font-display font-black text-lg mt-0.5">{c.name}</div>
          <div className="text-xs text-fg-muted">{c._count.members} members · {c._count.posts} posts</div>
        </div>
        {joined && (
          <span className="text-[10px] font-mono uppercase tracking-widest rounded-full px-2 py-0.5" style={{ background: `${accent}22`, color: accent }}>
            Joined
          </span>
        )}
      </div>
    </Link>
  );
}

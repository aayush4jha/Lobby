import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { GameCover, CornerBrackets, Scanlines } from "@/components/ui/GameCover";
import { themeFor } from "@/lib/gameThemes";

export const dynamic = "force-dynamic";

export default async function GamePage({ params }: { params: { slug: string } }) {
  const me = await currentUser();
  const g = await prisma.game.findUnique({
    where: { slug: params.slug },
    include: {
      _count: { select: { userGames: true, posts: true, communities: true } },
      communities: { include: { _count: { select: { members: true } } }, take: 6 },
    },
  });
  if (!g) notFound();
  const theme = themeFor(g.slug);
  const accent = theme?.accent ?? "#7C5CFF";

  const posts = await prisma.post.findMany({
    where: { gameId: g.id, visibility: "public" },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      author: { include: { profile: true } },
      game: true,
      community: true,
      _count: { select: { likes: true, comments: true } },
      likes: me ? { where: { userId: me.id }, select: { id: true } } : false,
      bookmarks: me ? { where: { userId: me.id }, select: { id: true } } : false,
    },
  });

  const feed: FeedPost[] = posts.map(p => ({
    id: p.id,
    body: p.body,
    mediaUrl: p.mediaUrl,
    mediaType: p.mediaType,
    createdAt: p.createdAt,
    author: { username: p.author.username, profile: p.author.profile ? { displayName: p.author.profile.displayName, avatarUrl: p.author.profile.avatarUrl } : null },
    game: p.game ? { slug: p.game.slug, title: p.game.title } : null,
    community: p.community ? { slug: p.community.slug, name: p.community.name } : null,
    _count: p._count,
    likedByMe: Array.isArray(p.likes) && p.likes.length > 0,
    bookmarkedByMe: Array.isArray(p.bookmarks) && p.bookmarks.length > 0,
  }));

  const genres = (g.genres ?? "").split(",").filter(Boolean);

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      {/* Full-bleed cinematic hero */}
      <div className="relative overflow-hidden rounded-3xl hairline shadow-card">
        <div className="relative aspect-[21/9] sm:aspect-[21/7]">
          <GameCover theme={theme} variant="hero" />
          <Scanlines />
        </div>
        <CornerBrackets color={accent} />
        <div className="absolute inset-0 flex items-end p-5 sm:p-10">
          <div className="flex items-end gap-5">
            <div className="hidden sm:block w-24 h-36 rounded-xl overflow-hidden ring-2 ring-white/20 shadow-xl shrink-0">
              <GameCover theme={theme} variant="portrait" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest" style={{ color: accent }}>// Title</div>
              <h1 className="font-display text-4xl sm:text-6xl font-black mt-1 leading-[0.95]">{g.title}</h1>
              {theme && <div className="mt-1 text-fg-muted">{theme.tagline}</div>}
              <div className="mt-3 flex flex-wrap gap-2">
                {genres.map(x => (
                  <span key={x} className="text-[10px] font-mono uppercase tracking-widest rounded-full px-2 py-0.5" style={{ background: `${accent}22`, color: accent }}>
                    {x}
                  </span>
                ))}
              </div>
              <div className="mt-3 text-xs font-mono text-fg-dim">
                {g._count.userGames} players · {g._count.posts} posts · {g._count.communities} communities
              </div>
            </div>
          </div>
        </div>
      </div>

      {g.communities.length > 0 && (
        <section>
          <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: accent }}>// Lobbies for {g.title}</div>
          <div className="grid sm:grid-cols-2 gap-3">
            {g.communities.map(c => (
              <Link key={c.id} href={`/c/${c.slug}`} className="rounded-2xl bg-bg-card hairline p-3 hover:bg-bg-hover">
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-fg-dim font-mono">c/{c.slug} · {c._count.members} members</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="text-xs font-mono uppercase tracking-widest" style={{ color: accent }}>// Feed</div>
        {feed.length === 0 ? (
          <div className="rounded-2xl bg-bg-card hairline p-8 text-center text-fg-muted">
            No posts tagged {g.title} yet.
          </div>
        ) : feed.map(p => <PostCard key={p.id} post={p} />)}
      </section>
    </div>
  );
}

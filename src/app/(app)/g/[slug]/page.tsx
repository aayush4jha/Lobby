import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { Avatar, Badge } from "@/components/ui/Card";
import { PostCard, type FeedPost } from "@/components/PostCard";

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
      <div className="rounded-2xl bg-bg-card hairline shadow-card overflow-hidden">
        {g.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={g.coverUrl} alt="" className="w-full h-40 sm:h-56 object-cover" />
        )}
        <div className="p-5">
          <h1 className="font-display text-3xl font-bold">{g.title}</h1>
          <div className="flex flex-wrap gap-2 mt-3">
            {genres.map(x => <Badge key={x} tone="accent">{x}</Badge>)}
          </div>
          <div className="text-sm text-fg-muted mt-3">
            {g._count.userGames} players · {g._count.posts} posts · {g._count.communities} communities
          </div>
        </div>
      </div>

      {g.communities.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-fg-muted mb-3">Communities for {g.title}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {g.communities.map(c => (
              <Link key={c.id} href={`/c/${c.slug}`} className="rounded-2xl bg-bg-card hairline p-3 hover:bg-bg-hover">
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-fg-dim">c/{c.slug} · {c._count.members} members</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-fg-muted">Latest posts</h2>
        {feed.length === 0 ? (
          <div className="rounded-2xl bg-bg-card hairline shadow-card p-8 text-center text-fg-muted">
            No posts tagged {g.title} yet.
          </div>
        ) : feed.map(p => <PostCard key={p.id} post={p} />)}
      </section>
    </div>
  );
}

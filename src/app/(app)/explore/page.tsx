import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { Avatar, Badge } from "@/components/ui/Card";
import { PostCard, type FeedPost } from "@/components/PostCard";

export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: { q?: string } }) {
  const me = await currentUser();
  const q = (searchParams.q ?? "").trim();

  if (q) return <SearchResults q={q} meId={me?.id ?? null} />;

  const [trendingGames, trendingCommunities, trendingPosts, topCreators] = await Promise.all([
    prisma.game.findMany({
      include: { _count: { select: { posts: true, userGames: true } } },
      orderBy: [{ userGames: { _count: "desc" } }],
      take: 8,
    }),
    prisma.community.findMany({
      include: { _count: { select: { members: true, posts: true } }, game: true },
      orderBy: { members: { _count: "desc" } },
      take: 6,
    }),
    prisma.post.findMany({
      where: { visibility: "public" },
      orderBy: [{ likes: { _count: "desc" } }, { createdAt: "desc" }],
      take: 10,
      include: {
        author: { include: { profile: true } },
        game: true,
        community: true,
        _count: { select: { likes: true, comments: true } },
        likes: me ? { where: { userId: me.id }, select: { id: true } } : false,
        bookmarks: me ? { where: { userId: me.id }, select: { id: true } } : false,
      },
    }),
    prisma.user.findMany({
      orderBy: { followers: { _count: "desc" } },
      include: { profile: true, _count: { select: { followers: true } } },
      take: 6,
    }),
  ]);

  const feed: FeedPost[] = trendingPosts.map(toFeedPost);

  return (
    <div className="pb-20 lg:pb-6 space-y-8">
      <h1 className="font-display text-2xl font-bold">Explore</h1>

      <section>
        <h2 className="text-sm font-semibold text-fg-muted mb-3">Trending games</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {trendingGames.map(g => (
            <Link key={g.id} href={`/g/${g.slug}`} className="relative rounded-xl overflow-hidden hairline hover:ring-1 hover:ring-accent/50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.coverUrl ?? "https://picsum.photos/400/225"} alt="" className="w-full aspect-video object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute bottom-2 left-2 right-2">
                <div className="text-sm font-semibold">{g.title}</div>
                <div className="text-[10px] text-fg-dim">{g._count.userGames} players · {g._count.posts} posts</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-fg-muted mb-3">Top communities</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {trendingCommunities.map(c => (
            <Link key={c.id} href={`/c/${c.slug}`} className="flex items-center gap-3 rounded-2xl bg-bg-card hairline shadow-card p-3 hover:bg-bg-hover">
              {c.iconUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.iconUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="font-medium truncate">{c.name}</div>
                  {c.game && <Badge tone="accent">{c.game.title}</Badge>}
                </div>
                <div className="text-xs text-fg-dim">{c._count.members} members</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-fg-muted mb-3">Creators to follow</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {topCreators.map(u => (
            <Link key={u.id} href={`/u/${u.username}`} className="flex items-center gap-3 rounded-2xl bg-bg-card hairline shadow-card p-3 hover:bg-bg-hover">
              <Avatar src={u.profile?.avatarUrl ?? null} alt={u.profile?.displayName ?? u.username} size={44} />
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate">{u.profile?.displayName ?? u.username}</div>
                <div className="text-xs text-fg-dim">@{u.username} · {u._count.followers} followers</div>
                {u.profile?.bio && <div className="text-xs text-fg-muted truncate mt-0.5">{u.profile.bio}</div>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-fg-muted">Trending posts</h2>
        {feed.map(p => <PostCard key={p.id} post={p} />)}
      </section>
    </div>
  );
}

async function SearchResults({ q, meId }: { q: string; meId: string | null }) {
  const query = q.toLowerCase();
  const [users, communities, games, posts] = await Promise.all([
    prisma.user.findMany({
      where: { OR: [{ username: { contains: query } }, { profile: { displayName: { contains: query } } }] },
      include: { profile: true, _count: { select: { followers: true } } },
      take: 10,
    }),
    prisma.community.findMany({
      where: { OR: [{ slug: { contains: query } }, { name: { contains: query } }] },
      include: { _count: { select: { members: true } }, game: true },
      take: 10,
    }),
    prisma.game.findMany({
      where: { OR: [{ slug: { contains: query } }, { title: { contains: query } }] },
      take: 10,
    }),
    prisma.post.findMany({
      where: { body: { contains: query } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        author: { include: { profile: true } },
        game: true,
        community: true,
        _count: { select: { likes: true, comments: true } },
        likes: meId ? { where: { userId: meId }, select: { id: true } } : false,
        bookmarks: meId ? { where: { userId: meId }, select: { id: true } } : false,
      },
    }),
  ]);

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      <h1 className="font-display text-2xl font-bold">Results for &ldquo;{q}&rdquo;</h1>

      {users.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-fg-muted mb-3">People</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {users.map(u => (
              <Link key={u.id} href={`/u/${u.username}`} className="flex items-center gap-3 rounded-2xl bg-bg-card hairline p-3 hover:bg-bg-hover">
                <Avatar src={u.profile?.avatarUrl ?? null} alt={u.profile?.displayName ?? u.username} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm truncate">{u.profile?.displayName ?? u.username}</div>
                  <div className="text-xs text-fg-dim">@{u.username}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {communities.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-fg-muted mb-3">Communities</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {communities.map(c => (
              <Link key={c.id} href={`/c/${c.slug}`} className="rounded-2xl bg-bg-card hairline p-3 hover:bg-bg-hover">
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-fg-dim">c/{c.slug} · {c._count.members} members</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {games.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-fg-muted mb-3">Games</h2>
          <div className="flex flex-wrap gap-2">
            {games.map(g => <Link key={g.id} href={`/g/${g.slug}`}><Badge tone="accent">{g.title}</Badge></Link>)}
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-fg-muted">Posts</h2>
          {posts.map(p => <PostCard key={p.id} post={toFeedPost(p)} />)}
        </section>
      )}

      {users.length + communities.length + games.length + posts.length === 0 && (
        <div className="rounded-2xl bg-bg-card hairline p-10 text-center text-fg-muted">
          No matches. Try a different search.
        </div>
      )}
    </div>
  );
}

function toFeedPost(p: {
  id: string;
  body: string;
  mediaUrl: string | null;
  mediaType: string | null;
  createdAt: Date;
  author: { username: string; profile: { displayName: string; avatarUrl: string | null } | null };
  game: { slug: string; title: string } | null;
  community: { slug: string; name: string } | null;
  _count: { likes: number; comments: number };
  likes?: unknown;
  bookmarks?: unknown;
}): FeedPost {
  return {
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
  };
}

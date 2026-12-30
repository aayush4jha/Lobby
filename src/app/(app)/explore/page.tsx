import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { Avatar } from "@/components/ui/Card";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { GameCover, CornerBrackets, Scanlines } from "@/components/ui/GameCover";
import { themeFor } from "@/lib/gameThemes";

export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: { q?: string } }) {
  const me = await currentUser();
  const q = (searchParams.q ?? "").trim();

  if (q) return <SearchResults q={q} meId={me?.id ?? null} />;

  const [trendingGames, trendingCommunities, trendingPosts, topCreators, featuredGame] = await Promise.all([
    prisma.game.findMany({
      include: { _count: { select: { posts: true, userGames: true } } },
      orderBy: [{ userGames: { _count: "desc" } }],
      take: 12,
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
    prisma.game.findFirst({ where: { slug: { in: ["valorant", "bgmi", "gta-v", "free-fire"] } } }),
  ]);

  const feed: FeedPost[] = trendingPosts.map(toFeedPost);
  const featuredTheme = themeFor(featuredGame?.slug ?? null);

  return (
    <div className="pb-20 lg:pb-6 space-y-10">
      {/* Featured hero */}
      {featuredGame && featuredTheme && (
        <Link href={`/g/${featuredGame.slug}`} className="relative block overflow-hidden rounded-3xl hairline">
          <div className="aspect-[21/9] sm:aspect-[21/7]">
            <GameCover theme={featuredTheme} variant="hero" />
            <Scanlines />
            <CornerBrackets color={featuredTheme.accent} />
          </div>
          <div className="absolute inset-0 flex items-end p-6 sm:p-10">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest" style={{ color: featuredTheme.accent }}>
                // Featured game
              </div>
              <div className="mt-2 font-display text-4xl sm:text-6xl font-black leading-[0.95]">{featuredTheme.title}</div>
              <div className="mt-2 text-fg-muted text-sm">{featuredTheme.tagline}</div>
            </div>
          </div>
        </Link>
      )}

      <Section kicker="Hot now" title="Trending titles">
        <HorizontalRail>
          {trendingGames.map(g => {
            const t = themeFor(g.slug);
            return (
              <Link key={g.id} href={`/g/${g.slug}`} className="shrink-0 w-40 sm:w-52 group">
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden ring-1 ring-white/5 group-hover:ring-white/20 transition-all">
                  <GameCover theme={t} variant="portrait" />
                  <CornerBrackets color={t?.accent ?? "#7C5CFF"} />
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: t?.accent ?? "#fff" }}>// {g._count.posts} posts</div>
                    <div className="font-display font-black text-base drop-shadow">{g.title}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </HorizontalRail>
      </Section>

      <Section kicker="Lobbies open" title="Top communities">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {trendingCommunities.map(c => {
            const t = themeFor(c.game?.slug ?? null);
            return (
              <Link key={c.id} href={`/c/${c.slug}`} className="group relative overflow-hidden rounded-2xl hairline">
                <div className="aspect-[16/7]">
                  <GameCover theme={t} variant="hero" />
                </div>
                <div className="absolute inset-0 flex items-end p-3">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: t?.accent ?? "#fff" }}>// c/{c.slug}</div>
                    <div className="font-display font-black text-lg mt-0.5">{c.name}</div>
                    <div className="text-xs text-fg-muted">{c._count.members} members · {c._count.posts} posts</div>
                  </div>
                </div>
                <CornerBrackets color={t?.accent ?? "#7C5CFF"} />
              </Link>
            );
          })}
        </div>
      </Section>

      <Section kicker="People" title="Creators to follow">
        <div className="grid sm:grid-cols-2 gap-3">
          {topCreators.map(u => (
            <Link key={u.id} href={`/u/${u.username}`} className="group flex items-center gap-3 rounded-2xl bg-bg-card hairline shadow-card p-3 hover:bg-bg-hover transition-colors">
              <Avatar src={u.profile?.avatarUrl ?? null} alt={u.profile?.displayName ?? u.username} size={48} />
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate">{u.profile?.displayName ?? u.username}</div>
                <div className="text-xs text-fg-dim">@{u.username} · {u._count.followers} followers</div>
                {u.profile?.bio && <div className="text-xs text-fg-muted truncate mt-0.5">{u.profile.bio}</div>}
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <Section kicker="Feed" title="Trending posts">
        <div className="space-y-3">
          {feed.map(p => <PostCard key={p.id} post={p} />)}
        </div>
      </Section>
    </div>
  );
}

function Section({ kicker, title, children }: { kicker: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4">
        <div className="text-xs font-mono uppercase tracking-widest text-accent">// {kicker}</div>
        <h2 className="font-display text-2xl font-black mt-1">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function HorizontalRail({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative -mx-4 sm:mx-0">
      <div className="overflow-x-auto pb-2 no-scrollbar">
        <div className="flex gap-3 px-4 sm:px-0">{children}</div>
      </div>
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
      <div>
        <div className="text-xs font-mono uppercase tracking-widest text-accent">// Query</div>
        <h1 className="font-display text-3xl font-black">&ldquo;{q}&rdquo;</h1>
      </div>

      {games.length > 0 && (
        <Section kicker="Games" title="Titles matching">
          <HorizontalRail>
            {games.map(g => {
              const t = themeFor(g.slug);
              return (
                <Link key={g.id} href={`/g/${g.slug}`} className="shrink-0 w-40 group">
                  <div className="relative aspect-[2/3] rounded-xl overflow-hidden ring-1 ring-white/5 group-hover:ring-white/20">
                    <GameCover theme={t} variant="portrait" />
                    <CornerBrackets color={t?.accent ?? "#7C5CFF"} />
                  </div>
                </Link>
              );
            })}
          </HorizontalRail>
        </Section>
      )}

      {users.length > 0 && (
        <Section kicker="People" title="Gamers">
          <div className="grid sm:grid-cols-2 gap-3">
            {users.map(u => (
              <Link key={u.id} href={`/u/${u.username}`} className="flex items-center gap-3 rounded-2xl bg-bg-card hairline p-3 hover:bg-bg-hover">
                <Avatar src={u.profile?.avatarUrl ?? null} alt={u.profile?.displayName ?? u.username} size={36} />
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{u.profile?.displayName ?? u.username}</div>
                  <div className="text-xs text-fg-dim">@{u.username}</div>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {communities.length > 0 && (
        <Section kicker="Communities" title="Lobbies">
          <div className="grid sm:grid-cols-2 gap-3">
            {communities.map(c => {
              const t = themeFor(c.game?.slug ?? null);
              return (
                <Link key={c.id} href={`/c/${c.slug}`} className="relative overflow-hidden rounded-2xl hairline aspect-[16/7]">
                  <GameCover theme={t} variant="hero" />
                  <div className="absolute inset-0 flex items-end p-3">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: t?.accent ?? "#fff" }}>// c/{c.slug}</div>
                      <div className="font-display font-black text-lg">{c.name}</div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </Section>
      )}

      {posts.length > 0 && (
        <Section kicker="Feed" title="Posts">
          <div className="space-y-3">
            {posts.map(p => <PostCard key={p.id} post={toFeedPost(p)} />)}
          </div>
        </Section>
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

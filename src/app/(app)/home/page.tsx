import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getHomeFeed } from "@/lib/feed";
import { Composer } from "@/components/Composer";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { Avatar } from "@/components/ui/Card";
import { FollowButtonClient } from "@/components/FollowButton";
import { GameCover, CornerBrackets } from "@/components/ui/GameCover";
import { themeFor } from "@/lib/gameThemes";
import { ArrowRight, Flame } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const me = await requireUser();

  const [posts, communities, games, suggestedUsers, suggestedCommunities, trendingGames] = await Promise.all([
    getHomeFeed(me.id),
    prisma.communityMember.findMany({
      where: { userId: me.id },
      include: { community: true },
      take: 20,
    }),
    prisma.userGame.findMany({ where: { userId: me.id }, include: { game: true }, take: 20 }),
    prisma.user.findMany({
      where: { id: { not: me.id }, followers: { none: { followerId: me.id } } },
      include: { profile: true, _count: { select: { followers: true } } },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.community.findMany({
      where: { members: { none: { userId: me.id } } },
      include: { _count: { select: { members: true } }, game: true },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.game.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { posts: { _count: "desc" } },
      take: 6,
    }),
  ]);

  const feed: FeedPost[] = posts.map(p => ({
    id: p.id,
    body: p.body,
    mediaUrl: p.mediaUrl,
    mediaType: p.mediaType,
    createdAt: p.createdAt,
    author: { username: p.author.username, profile: p.author.profile ? { displayName: p.author.profile.displayName, avatarUrl: p.author.profile.avatarUrl } : null },
    game: p.game ? { slug: p.game.slug, title: p.game.title } : null,
    community: p.community ? { slug: p.community.slug, name: p.community.name } : null,
    _count: { likes: p._count.likes, comments: p._count.comments },
    likedByMe: Array.isArray(p.likes) && p.likes.length > 0,
    bookmarkedByMe: Array.isArray(p.bookmarks) && p.bookmarks.length > 0,
  }));

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6 pb-20 lg:pb-6">
      <div className="min-w-0 space-y-4">
        {/* Welcome strip */}
        <div className="relative overflow-hidden rounded-2xl hairline p-5" style={{ background: "linear-gradient(135deg, rgba(124,92,255,0.18), rgba(43,212,166,0.08))" }}>
          <div className="text-xs font-mono uppercase tracking-widest text-accent">// Welcome back, {me.profile?.displayName ?? me.username}</div>
          <div className="mt-2 font-display text-xl font-bold">Your feed, tuned to your games.</div>
          <div className="mt-1 text-sm text-fg-muted">Follow → play → post → repeat.</div>
        </div>

        <Composer
          me={{ name: me.profile?.displayName ?? me.username, image: me.profile?.avatarUrl ?? null }}
          games={games.map(x => ({ id: x.game.id, label: x.game.title }))}
          communities={communities.map(x => ({ id: x.community.id, label: x.community.slug }))}
        />

        {feed.length === 0 ? (
          <div className="rounded-2xl bg-bg-card hairline shadow-card p-10 text-center">
            <div className="text-5xl mb-3">🎮</div>
            <div className="font-semibold text-lg">Your feed is quiet.</div>
            <p className="text-sm text-fg-muted mt-2 max-w-sm mx-auto">
              Follow some gamers, join a community, or post a clip to get things moving.
            </p>
            <div className="mt-6 flex gap-2 justify-center">
              <Link href="/explore" className="rounded-xl bg-accent text-white px-4 py-2 text-sm font-medium">Explore</Link>
              <Link href="/communities" className="rounded-xl bg-bg-elevated hairline px-4 py-2 text-sm font-medium hover:bg-bg-hover">Communities</Link>
            </div>
          </div>
        ) : (
          feed.map(p => <PostCard key={p.id} post={p} />)
        )}
      </div>

      <aside className="hidden lg:block space-y-4">
        <RailCard title="Trending titles" kicker="Hot right now" icon={<Flame size={14} />}>
          <div className="grid grid-cols-3 gap-2">
            {trendingGames.map(g => {
              const t = themeFor(g.slug);
              return (
                <Link key={g.id} href={`/g/${g.slug}`} className="relative aspect-[2/3] rounded-lg overflow-hidden ring-1 ring-white/5 hover:ring-white/20 transition-all">
                  <GameCover theme={t} variant="portrait" />
                  <CornerBrackets color={t?.accent ?? "#7C5CFF"} />
                </Link>
              );
            })}
          </div>
        </RailCard>

        <RailCard title="Gamers to follow" kicker="Suggested">
          <div className="space-y-3">
            {suggestedUsers.map(u => (
              <div key={u.id} className="flex items-center gap-3">
                <Link href={`/u/${u.username}`} className="shrink-0">
                  <Avatar src={u.profile?.avatarUrl ?? null} alt={u.profile?.displayName ?? u.username} size={36} />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/u/${u.username}`} className="font-medium text-sm truncate block hover:underline">
                    {u.profile?.displayName ?? u.username}
                  </Link>
                  <div className="text-xs text-fg-dim truncate">@{u.username} · {u._count.followers} followers</div>
                </div>
                <FollowButtonClient userId={u.id} />
              </div>
            ))}
            {suggestedUsers.length === 0 && (
              <div className="text-xs text-fg-dim">You're following the whole crew.</div>
            )}
          </div>
        </RailCard>

        <RailCard title="Join a community" kicker="Lobbies open">
          <div className="space-y-2">
            {suggestedCommunities.map(c => {
              const t = themeFor(c.game?.slug ?? null);
              return (
                <Link key={c.id} href={`/c/${c.slug}`} className="group block">
                  <div className="relative overflow-hidden rounded-lg hairline p-3 hover:bg-bg-hover transition-colors">
                    <div
                      aria-hidden
                      className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity"
                      style={t ? { background: `linear-gradient(90deg, ${t.accent}20, transparent 60%)` } : undefined}
                    />
                    <div className="relative">
                      <div className="font-medium text-sm truncate">{c.name}</div>
                      <div className="text-xs text-fg-dim flex items-center gap-2">
                        <span className="font-mono">c/{c.slug}</span>
                        <span>·</span>
                        <span>{c._count.members} members</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          <Link href="/communities" className="mt-3 inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg">
            Browse all <ArrowRight size={12} />
          </Link>
        </RailCard>

        <div className="rounded-2xl hairline p-4 text-xs text-fg-muted" style={{ background: "linear-gradient(135deg, rgba(124,92,255,0.08), transparent)" }}>
          <div className="font-mono uppercase tracking-widest text-accent">// The deal</div>
          <div className="mt-2 text-sm text-fg">Free, forever.</div>
          <div className="mt-1">Lobby makes money from ads and brand partnerships. Not from your wallet.</div>
        </div>
      </aside>
    </div>
  );
}

function RailCard({ title, kicker, icon, children }: { title: string; kicker: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-bg-card hairline shadow-card p-4">
      <div className="mb-3">
        <div className="text-[10px] font-mono uppercase tracking-widest text-accent flex items-center gap-1.5">
          {icon}
          <span>// {kicker}</span>
        </div>
        <div className="text-sm font-semibold mt-1">{title}</div>
      </div>
      {children}
    </div>
  );
}

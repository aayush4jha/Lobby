import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getHomeFeed } from "@/lib/feed";
import { Composer } from "@/components/Composer";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { Avatar, Badge } from "@/components/ui/Card";
import { FollowButtonClient } from "@/components/FollowButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const me = await requireUser();

  const [posts, communities, games, suggestedUsers, suggestedCommunities] = await Promise.all([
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
    <div className="grid lg:grid-cols-[1fr_280px] gap-6 pb-20 lg:pb-6">
      <div className="min-w-0 space-y-4">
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
        <div className="rounded-2xl bg-bg-card hairline shadow-card p-4">
          <div className="text-sm font-semibold mb-3">Suggested gamers</div>
          <div className="space-y-3">
            {suggestedUsers.map(u => (
              <div key={u.id} className="flex items-center gap-3">
                <Link href={`/u/${u.username}`}>
                  <Avatar src={u.profile?.avatarUrl ?? null} alt={u.profile?.displayName ?? u.username} size={36} />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/u/${u.username}`} className="font-medium text-sm truncate block hover:underline">
                    {u.profile?.displayName ?? u.username}
                  </Link>
                  <div className="text-xs text-fg-dim truncate">@{u.username}</div>
                </div>
                <FollowButtonClient userId={u.id} />
              </div>
            ))}
            {suggestedUsers.length === 0 && (
              <div className="text-xs text-fg-dim">You're following the whole crew.</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-bg-card hairline shadow-card p-4">
          <div className="text-sm font-semibold mb-3">Communities to join</div>
          <div className="space-y-3">
            {suggestedCommunities.map(c => (
              <Link key={c.id} href={`/c/${c.slug}`} className="flex items-center gap-3 hover:bg-bg-hover rounded-lg p-1 -mx-1">
                {c.iconUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.iconUrl} alt="" className="w-9 h-9 rounded-lg object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm truncate">{c.name}</div>
                  <div className="text-xs text-fg-dim">{c._count.members} members</div>
                </div>
                {c.game && <Badge tone="accent">{c.game.title}</Badge>}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-card-gradient hairline p-4">
          <div className="text-sm text-fg-muted">Free, forever.</div>
          <div className="text-sm mt-1">Arcadia makes money from ads, sponsorships and brand partnerships — not from your wallet.</div>
        </div>
      </aside>
    </div>
  );
}


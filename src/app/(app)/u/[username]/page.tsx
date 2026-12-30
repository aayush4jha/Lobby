import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { Avatar } from "@/components/ui/Card";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { FollowButtonClient } from "@/components/FollowButton";
import { Button } from "@/components/ui/Button";
import { MapPin, Pencil } from "lucide-react";
import { GameCover, CornerBrackets, Scanlines } from "@/components/ui/GameCover";
import { themeFor } from "@/lib/gameThemes";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: { params: { username: string } }) {
  const me = await currentUser();
  const u = await prisma.user.findUnique({
    where: { username: params.username },
    include: {
      profile: true,
      userGames: { include: { game: true } },
      userPlatforms: { include: { platform: true } },
      _count: { select: { followers: true, following: true, posts: true } },
    },
  });
  if (!u) notFound();

  const primaryGame = u.userGames[0]?.game;
  const theme = themeFor(primaryGame?.slug ?? null);
  const accent = theme?.accent ?? "#7C5CFF";

  const [posts, following] = await Promise.all([
    prisma.post.findMany({
      where: { authorId: u.id, visibility: "public" },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        author: { include: { profile: true } },
        game: true,
        community: true,
        _count: { select: { likes: true, comments: true } },
        likes: me ? { where: { userId: me.id }, select: { id: true } } : false,
        bookmarks: me ? { where: { userId: me.id }, select: { id: true } } : false,
      },
    }),
    me && me.id !== u.id
      ? prisma.follow.findUnique({ where: { followerId_followingId: { followerId: me.id, followingId: u.id } } })
      : null,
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

  const isMe = me?.id === u.id;
  const displayName = u.profile?.displayName ?? u.username;

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      {/* Themed hero: uses user's primary game or themed gradient */}
      <div className="relative overflow-hidden rounded-3xl hairline shadow-card">
        <div className="relative aspect-[21/8] sm:aspect-[21/6]">
          <GameCover theme={theme} variant="hero" />
          <Scanlines />
        </div>
        <CornerBrackets color={accent} />
      </div>

      <div className="rounded-2xl bg-bg-card hairline shadow-card p-5 -mt-16 relative z-10 mx-2 sm:mx-6">
        <div className="flex items-start gap-4">
          <div className="-mt-10 ring-4 ring-bg-card rounded-full">
            <Avatar src={u.profile?.avatarUrl ?? null} alt={displayName} size={80} ring={false} />
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: accent }}>// Gamer card</div>
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <h1 className="font-display text-2xl sm:text-3xl font-black">{displayName}</h1>
            </div>
            <div className="text-sm font-mono text-fg-dim">@{u.username}</div>
          </div>
          <div className="pt-1">
            {isMe ? (
              <Link href="/settings"><Button variant="secondary" size="sm"><Pencil size={14} /> Edit</Button></Link>
            ) : me ? (
              <FollowButtonClient userId={u.id} initiallyFollowing={!!following} />
            ) : (
              <Link href="/login"><Button size="sm">Follow</Button></Link>
            )}
          </div>
        </div>

        {u.profile?.bio && <p className="mt-4 text-fg">{u.profile.bio}</p>}

        {/* HUD stat row */}
        <div className="mt-5 grid grid-cols-3 rounded-xl bg-bg-elevated hairline overflow-hidden divide-x divide-border-subtle">
          <Stat label="Following" value={u._count.following} />
          <Stat label="Followers" value={u._count.followers} />
          <Stat label="Posts" value={u._count.posts} />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-muted">
          {u.profile?.location && <div className="flex items-center gap-1"><MapPin size={14} /> {u.profile.location}</div>}
        </div>

        {u.userGames.length > 0 && (
          <div className="mt-5">
            <div className="text-[10px] font-mono uppercase tracking-widest text-fg-muted mb-2">// Loadout</div>
            <div className="flex flex-wrap gap-2">
              {u.userGames.map(g => {
                const t = themeFor(g.game.slug);
                const c = t?.accent ?? "#7C5CFF";
                return (
                  <Link key={g.id} href={`/g/${g.game.slug}`} className="text-[10px] font-mono uppercase tracking-widest rounded-full px-2 py-0.5" style={{ background: `${c}22`, color: c }}>
                    {g.game.title}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {u.userPlatforms.length > 0 && (
          <div className="mt-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-fg-muted mb-2">// Platforms</div>
            <div className="flex flex-wrap gap-2">
              {u.userPlatforms.map(p => (
                <span key={p.id} className="text-[10px] font-mono uppercase tracking-widest rounded-full px-2 py-0.5 bg-bg-elevated text-fg-muted">
                  {p.platform.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4 px-2 sm:px-0">
        {feed.length === 0 ? (
          <div className="rounded-2xl bg-bg-card hairline shadow-card p-8 text-center text-fg-muted">
            {isMe ? "You haven't posted yet." : "No posts yet."}
          </div>
        ) : feed.map(p => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-3 text-center">
      <div className="font-display text-xl font-black tabular-nums">{value}</div>
      <div className="text-[10px] font-mono uppercase tracking-widest text-fg-muted mt-0.5">{label}</div>
    </div>
  );
}

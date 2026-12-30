import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { Composer } from "@/components/Composer";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { Avatar } from "@/components/ui/Card";
import { JoinButton } from "./JoinButton";
import { GameCover, CornerBrackets, Scanlines } from "@/components/ui/GameCover";
import { themeFor } from "@/lib/gameThemes";

export const dynamic = "force-dynamic";

export default async function CommunityPage({ params }: { params: { slug: string } }) {
  const me = await currentUser();
  const c = await prisma.community.findUnique({
    where: { slug: params.slug },
    include: {
      game: true,
      owner: { include: { profile: true } },
      _count: { select: { members: true, posts: true } },
    },
  });
  if (!c) notFound();

  const theme = themeFor(c.game?.slug ?? null);
  const accent = theme?.accent ?? "#7C5CFF";

  const [posts, membership, members, userGames] = await Promise.all([
    prisma.post.findMany({
      where: { communityId: c.id, visibility: "public" },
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
    me ? prisma.communityMember.findUnique({ where: { communityId_userId: { communityId: c.id, userId: me.id } } }) : null,
    prisma.communityMember.findMany({
      where: { communityId: c.id },
      take: 12,
      include: { user: { include: { profile: true } } },
      orderBy: { joinedAt: "asc" },
    }),
    me ? prisma.userGame.findMany({ where: { userId: me.id }, include: { game: true } }) : [],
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
    <div className="pb-20 lg:pb-6 space-y-6">
      {/* Cinematic hero */}
      <div className="relative overflow-hidden rounded-3xl hairline shadow-card">
        <div className="relative aspect-[21/8] sm:aspect-[21/6]">
          <GameCover theme={theme} variant="hero" />
          <Scanlines />
        </div>
        <CornerBrackets color={accent} />
        <div className="absolute inset-0 flex items-end p-5 sm:p-8">
          <div className="flex items-end gap-4 flex-1">
            <div className="hidden sm:block w-20 h-28 rounded-xl overflow-hidden ring-2 ring-white/20 shadow-xl shrink-0">
              <GameCover theme={theme} variant="portrait" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-widest" style={{ color: accent }}>
                // Community
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-black mt-1 leading-[0.95]">{c.name}</h1>
              <div className="text-xs font-mono text-fg-dim mt-2">
                c/{c.slug} · {c._count.members} members · {c._count.posts} posts
              </div>
            </div>
            <div className="shrink-0 pb-1">
              {me ? (
                <JoinButton slug={c.slug} joined={!!membership} isOwner={c.ownerId === me.id} />
              ) : (
                <Link href="/login" className="rounded-xl bg-accent text-white px-4 py-2 text-sm font-medium">Join</Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {c.description && (
        <div className="rounded-2xl bg-bg-card hairline p-4">
          <div className="text-xs font-mono uppercase tracking-widest" style={{ color: accent }}>// About</div>
          <p className="mt-2 text-sm text-fg">{c.description}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_280px] gap-6">
        <div className="min-w-0 space-y-4">
          {me && membership && (
            <Composer
              me={{ name: me.profile?.displayName ?? me.username, image: me.profile?.avatarUrl ?? null }}
              games={userGames.map(x => ({ id: x.game.id, label: x.game.title }))}
              communities={[{ id: c.id, label: c.slug }]}
              defaultCommunityId={c.id}
            />
          )}
          {!membership && me && (
            <div className="rounded-2xl bg-bg-card hairline p-5 text-sm text-fg-muted">
              Join the community to post here.
            </div>
          )}
          {feed.length === 0 ? (
            <div className="rounded-2xl bg-bg-card hairline shadow-card p-8 text-center">
              <div className="text-4xl mb-2">👋</div>
              <div className="font-semibold">Be the first to post in {c.name}.</div>
            </div>
          ) : feed.map(p => <PostCard key={p.id} post={p} />)}
        </div>

        <aside className="hidden lg:block space-y-4">
          <div className="rounded-2xl bg-bg-card hairline shadow-card p-4">
            <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: accent }}>// Moderator</div>
            <div className="mt-2 flex items-center gap-3">
              <Link href={`/u/${c.owner.username}`}>
                <Avatar src={c.owner.profile?.avatarUrl ?? null} alt={c.owner.profile?.displayName ?? c.owner.username} size={36} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/u/${c.owner.username}`} className="text-sm font-medium block hover:underline truncate">
                  {c.owner.profile?.displayName ?? c.owner.username}
                </Link>
                <div className="text-xs text-fg-dim">Owner</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-bg-card hairline shadow-card p-4">
            <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: accent }}>// Roster</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {members.map(m => (
                <Link key={m.id} href={`/u/${m.user.username}`} title={m.user.profile?.displayName ?? m.user.username}>
                  <Avatar src={m.user.profile?.avatarUrl ?? null} alt={m.user.profile?.displayName ?? m.user.username} size={30} />
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

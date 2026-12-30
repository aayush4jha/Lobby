import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { Composer } from "@/components/Composer";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { Avatar, Badge } from "@/components/ui/Card";
import { JoinButton } from "./JoinButton";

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
      take: 8,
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
      <div className="rounded-2xl bg-bg-card hairline shadow-card overflow-hidden">
        {c.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.coverUrl} alt="" className="w-full h-36 sm:h-48 object-cover" />
        )}
        <div className="p-5 flex items-start gap-4">
          {c.iconUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.iconUrl} alt="" className="w-16 h-16 rounded-xl object-cover -mt-12 ring-4 ring-bg-card" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl font-bold">{c.name}</h1>
              {c.game && <Badge tone="accent">{c.game.title}</Badge>}
            </div>
            <div className="text-xs text-fg-dim mt-1">c/{c.slug} · {c._count.members} members · {c._count.posts} posts</div>
            {c.description && <p className="text-sm text-fg-muted mt-3">{c.description}</p>}
          </div>
          <div className="shrink-0">
            {me ? (
              <JoinButton slug={c.slug} joined={!!membership} isOwner={c.ownerId === me.id} />
            ) : (
              <Link href="/login" className="rounded-xl bg-accent text-white px-4 py-2 text-sm font-medium">Join</Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_260px] gap-6">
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
            <div className="text-sm font-semibold mb-3">Moderators</div>
            <div className="flex items-center gap-3">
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
            <div className="text-sm font-semibold mb-3">Members</div>
            <div className="flex flex-wrap gap-2">
              {members.map(m => (
                <Link key={m.id} href={`/u/${m.user.username}`} title={m.user.profile?.displayName ?? m.user.username}>
                  <Avatar src={m.user.profile?.avatarUrl ?? null} alt={m.user.profile?.displayName ?? m.user.username} size={32} />
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

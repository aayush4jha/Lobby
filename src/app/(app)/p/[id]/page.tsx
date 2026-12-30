import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { PostCard, type FeedPost } from "@/components/PostCard";
import { CommentThread } from "./CommentThread";

export const dynamic = "force-dynamic";

export default async function PostPage({ params }: { params: { id: string } }) {
  const me = await currentUser();
  const p = await prisma.post.findUnique({
    where: { id: params.id },
    include: {
      author: { include: { profile: true } },
      game: true,
      community: true,
      _count: { select: { likes: true, comments: true } },
      likes: me ? { where: { userId: me.id }, select: { id: true } } : false,
      bookmarks: me ? { where: { userId: me.id }, select: { id: true } } : false,
    },
  });
  if (!p) notFound();

  const comments = await prisma.comment.findMany({
    where: { postId: p.id, parentId: null },
    orderBy: { createdAt: "asc" },
    include: {
      author: { include: { profile: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: { author: { include: { profile: true } } },
      },
    },
  });

  const feedPost: FeedPost = {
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
  };

  return (
    <div className="pb-20 lg:pb-6 space-y-4 max-w-2xl mx-auto">
      <Link href="/home" className="text-sm text-fg-muted hover:text-fg">← Back to feed</Link>
      <PostCard post={feedPost} />
      <CommentThread
        postId={p.id}
        signedIn={!!me}
        meAvatar={me?.profile?.avatarUrl ?? null}
        meName={me?.profile?.displayName ?? me?.username ?? "me"}
        initialComments={comments.map(c => ({
          id: c.id,
          body: c.body,
          createdAt: c.createdAt.toISOString(),
          author: {
            username: c.author.username,
            displayName: c.author.profile?.displayName ?? c.author.username,
            avatarUrl: c.author.profile?.avatarUrl ?? null,
          },
          replies: c.replies.map(r => ({
            id: r.id,
            body: r.body,
            createdAt: r.createdAt.toISOString(),
            author: {
              username: r.author.username,
              displayName: r.author.profile?.displayName ?? r.author.username,
              avatarUrl: r.author.profile?.avatarUrl ?? null,
            },
          })),
        }))}
      />
    </div>
  );
}

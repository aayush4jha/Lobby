"use client";

import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Avatar, Badge } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

type PostAuthor = {
  username: string;
  profile: { displayName: string; avatarUrl: string | null } | null;
};
type PostGame = { slug: string; title: string } | null;
type PostCommunity = { slug: string; name: string } | null;

export type FeedPost = {
  id: string;
  body: string;
  mediaUrl: string | null;
  mediaType: string | null;
  createdAt: string | Date;
  author: PostAuthor;
  game: PostGame;
  community: PostCommunity;
  _count: { likes: number; comments: number };
  likedByMe: boolean;
  bookmarkedByMe: boolean;
};

export function PostCard({ post }: { post: FeedPost }) {
  const [liked, setLiked] = useState(post.likedByMe);
  const [likes, setLikes] = useState(post._count.likes);
  const [bookmarked, setBookmarked] = useState(post.bookmarkedByMe);
  const [, startTransition] = useTransition();

  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    setLikes(l => l + (next ? 1 : -1));
    startTransition(async () => {
      await fetch(`/api/posts/${post.id}/like`, { method: next ? "POST" : "DELETE" });
    });
  };

  const toggleBookmark = () => {
    const next = !bookmarked;
    setBookmarked(next);
    startTransition(async () => {
      await fetch(`/api/posts/${post.id}/bookmark`, { method: next ? "POST" : "DELETE" });
    });
  };

  const displayName = post.author.profile?.displayName ?? post.author.username;
  const avatar = post.author.profile?.avatarUrl ?? null;
  const time = relTime(new Date(post.createdAt));

  return (
    <article className="rounded-2xl bg-bg-card hairline shadow-card p-4 animate-fade-in">
      <header className="flex items-center gap-3">
        <Link href={`/u/${post.author.username}`}>
          <Avatar src={avatar} alt={displayName} size={40} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Link href={`/u/${post.author.username}`} className="font-semibold truncate hover:underline">
              {displayName}
            </Link>
            <span className="text-fg-dim text-sm">@{post.author.username}</span>
            <span className="text-fg-dim text-sm">· {time}</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {post.community && (
              <Link href={`/c/${post.community.slug}`} className="text-xs text-fg-muted hover:text-fg">
                in <span className="font-medium">c/{post.community.slug}</span>
              </Link>
            )}
            {post.game && <Badge tone="accent">{post.game.title}</Badge>}
          </div>
        </div>
        <button className="text-fg-dim hover:text-fg p-1.5 rounded-md hover:bg-bg-hover" aria-label="More">
          <MoreHorizontal size={18} />
        </button>
      </header>

      <div className="mt-3 text-fg whitespace-pre-wrap leading-relaxed">{linkify(post.body)}</div>

      {post.mediaUrl && post.mediaType === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.mediaUrl} alt="" className="mt-3 rounded-xl w-full object-cover max-h-[560px]" />
      )}
      {post.mediaUrl && post.mediaType === "video" && (
        <video src={post.mediaUrl} controls className="mt-3 rounded-xl w-full max-h-[560px]" />
      )}

      <footer className="mt-4 flex items-center gap-1 text-fg-muted">
        <button
          onClick={toggleLike}
          className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-bg-hover transition-colors", liked && "text-danger")}
          aria-label="Like"
        >
          <Heart size={18} fill={liked ? "currentColor" : "none"} />
          <span className="text-sm">{likes}</span>
        </button>
        <Link
          href={`/p/${post.id}`}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-bg-hover transition-colors"
          aria-label="Comments"
        >
          <MessageCircle size={18} />
          <span className="text-sm">{post._count.comments}</span>
        </Link>
        <button
          onClick={toggleBookmark}
          className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-bg-hover transition-colors", bookmarked && "text-accent")}
          aria-label="Bookmark"
        >
          <Bookmark size={18} fill={bookmarked ? "currentColor" : "none"} />
        </button>
        <button
          onClick={() => {
            if (typeof navigator !== "undefined" && navigator.share) {
              navigator.share({ title: displayName + " on Arcadia", url: location.origin + "/p/" + post.id }).catch(() => {});
            } else if (typeof navigator !== "undefined") {
              navigator.clipboard.writeText(location.origin + "/p/" + post.id);
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-bg-hover transition-colors"
          aria-label="Share"
        >
          <Share2 size={18} />
        </button>
      </footer>
    </article>
  );
}

function relTime(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return s + "s";
  if (s < 3600) return Math.floor(s / 60) + "m";
  if (s < 86400) return Math.floor(s / 3600) + "h";
  if (s < 2592000) return Math.floor(s / 86400) + "d";
  return d.toLocaleDateString();
}

function linkify(body: string) {
  const parts = body.split(/(#[a-z0-9_]{2,30}|@[a-z0-9_]{2,30})/gi);
  return parts.map((part, i) => {
    if (/^#/.test(part)) return <Link key={i} href={`/explore?q=${part.slice(1)}`} className="text-accent hover:underline">{part}</Link>;
    if (/^@/.test(part)) return <Link key={i} href={`/u/${part.slice(1)}`} className="text-accent hover:underline">{part}</Link>;
    return part;
  });
}

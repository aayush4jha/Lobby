"use client";

import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Avatar } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { themeFor } from "@/lib/gameThemes";
import { CornerBrackets, Scanlines } from "@/components/ui/GameCover";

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
  const [burst, setBurst] = useState(0);
  const [, startTransition] = useTransition();
  const reduce = useReducedMotion();
  const theme = themeFor(post.game?.slug ?? null);
  const accent = theme?.accent ?? "#7C5CFF";

  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    setLikes(l => l + (next ? 1 : -1));
    if (next) setBurst(b => b + 1);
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
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl bg-bg-card hairline shadow-card p-4 hover:bg-[#13171f] transition-colors group"
      style={{ ["--accent" as string]: accent }}
    >
      {/* subtle left accent bar — gives feed rhythm and ties card to its game */}
      <span
        aria-hidden
        className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: `linear-gradient(to bottom, ${accent}, transparent)` }}
      />

      <header className="flex items-center gap-3">
        <Link href={`/u/${post.author.username}`} className="shrink-0">
          <Avatar src={avatar} alt={displayName} size={40} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href={`/u/${post.author.username}`} className="font-semibold truncate hover:underline">
              {displayName}
            </Link>
            <span className="text-fg-dim text-sm">@{post.author.username}</span>
            <span className="text-fg-dim text-sm">· {time}</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-xs">
            {post.community && (
              <Link href={`/c/${post.community.slug}`} className="text-fg-muted hover:text-fg">
                <span className="font-mono text-fg-dim">c/</span>{post.community.slug}
              </Link>
            )}
            {post.game && (
              <Link
                href={`/g/${post.game.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono uppercase tracking-widest text-[10px] hairline"
                style={{ color: accent, background: `${accent}10` }}
              >
                <span className="h-1 w-1 rounded-full" style={{ background: accent }} />
                {post.game.title}
              </Link>
            )}
          </div>
        </div>
        <button className="text-fg-dim hover:text-fg p-1.5 rounded-md hover:bg-bg-hover" aria-label="More">
          <MoreHorizontal size={18} />
        </button>
      </header>

      <div className="mt-3 text-fg whitespace-pre-wrap leading-relaxed">{linkify(post.body, accent)}</div>

      {post.mediaUrl && (
        <div className="relative mt-3 rounded-xl overflow-hidden ring-1 ring-white/5">
          {post.mediaType === "video" ? (
            <video src={post.mediaUrl} controls className="w-full max-h-[560px]" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.mediaUrl} alt="" className="w-full object-cover max-h-[560px]" />
          )}
          <CornerBrackets color={accent} />
          <Scanlines />
        </div>
      )}

      <footer className="mt-4 flex items-center gap-1 text-fg-muted">
        <ActionButton onClick={toggleLike} active={liked} activeColor="#F55D7A" label="Like">
          <span className="relative">
            <Heart size={18} fill={liked ? "currentColor" : "none"} />
            {burst > 0 && !reduce && (
              <motion.span
                key={burst}
                initial={{ opacity: 1, scale: 0.8 }}
                animate={{ opacity: 0, scale: 2.2 }}
                transition={{ duration: 0.6 }}
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{ boxShadow: "0 0 0 2px #F55D7A inset" }}
              />
            )}
          </span>
          <span className="text-sm tabular-nums">{likes}</span>
        </ActionButton>
        <Link href={`/p/${post.id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-bg-hover transition-colors" aria-label="Comments">
          <MessageCircle size={18} />
          <span className="text-sm tabular-nums">{post._count.comments}</span>
        </Link>
        <ActionButton onClick={toggleBookmark} active={bookmarked} activeColor={accent} label="Bookmark">
          <Bookmark size={18} fill={bookmarked ? "currentColor" : "none"} />
        </ActionButton>
        <button
          onClick={() => {
            if (typeof navigator !== "undefined" && navigator.share) {
              navigator.share({ title: displayName + " on Lobby", url: location.origin + "/p/" + post.id }).catch(() => {});
            } else if (typeof navigator !== "undefined") {
              navigator.clipboard.writeText(location.origin + "/p/" + post.id);
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-bg-hover transition-colors"
          aria-label="Share"
        >
          <Share2 size={18} />
        </button>
      </footer>
    </motion.article>
  );
}

function ActionButton({
  onClick,
  active,
  activeColor,
  label,
  children,
}: {
  onClick: () => void;
  active: boolean;
  activeColor: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-bg-hover transition-colors")}
      style={active ? { color: activeColor } : undefined}
      aria-label={label}
    >
      {children}
    </motion.button>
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

function linkify(body: string, accent: string) {
  const parts = body.split(/(#[a-z0-9_]{2,30}|@[a-z0-9_]{2,30})/gi);
  return parts.map((part, i) => {
    if (/^#/.test(part)) return <Link key={i} href={`/explore?q=${part.slice(1)}`} className="hover:underline" style={{ color: accent }}>{part}</Link>;
    if (/^@/.test(part)) return <Link key={i} href={`/u/${part.slice(1)}`} className="text-accent hover:underline">{part}</Link>;
    return part;
  });
}

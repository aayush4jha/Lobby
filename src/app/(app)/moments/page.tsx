import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";
import { MomentsGrid } from "./MomentsGrid";
import { themeFor } from "@/lib/gameThemes";

export const dynamic = "force-dynamic";

export default async function MomentsPage() {
  const me = await currentUser();
  const posts = await prisma.post.findMany({
    where: { visibility: "public", mediaUrl: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { author: { include: { profile: true } }, game: true, _count: { select: { likes: true, comments: true } } },
  });

  const moments = posts.map(p => ({
    id: p.id,
    mediaUrl: p.mediaUrl!,
    mediaType: p.mediaType ?? "image",
    author: p.author.profile?.displayName ?? p.author.username,
    username: p.author.username,
    avatar: p.author.profile?.avatarUrl ?? null,
    likes: p._count.likes,
    comments: p._count.comments,
    game: p.game ? { slug: p.game.slug, title: p.game.title, accent: themeFor(p.game.slug)?.accent ?? "#7C5CFF" } : null,
  }));

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      <header>
        <div className="text-xs font-mono uppercase tracking-widest text-accent">// Game Moments</div>
        <div className="flex items-end justify-between">
          <h1 className="font-display text-3xl font-black mt-1">Clips. Screenshots. Memes.</h1>
          <div className="text-sm text-fg-muted">{moments.length} in rotation</div>
        </div>
      </header>

      {moments.length === 0 ? (
        <div className="rounded-2xl bg-bg-card hairline shadow-card p-10 text-center text-fg-muted">
          No moments yet. {me ? "Share the first one from your feed." : "Sign in and share one."}
        </div>
      ) : <MomentsGrid items={moments} />}
    </div>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function MomentsPage() {
  const me = await currentUser();
  const posts = await prisma.post.findMany({
    where: { visibility: "public", mediaUrl: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 48,
    include: { author: { include: { profile: true } }, game: true, _count: { select: { likes: true, comments: true } } },
  });

  return (
    <div className="pb-20 lg:pb-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Game Moments</h1>
        <div className="text-sm text-fg-muted">Clips, screenshots, memes</div>
      </header>

      {posts.length === 0 ? (
        <div className="rounded-2xl bg-bg-card hairline shadow-card p-10 text-center text-fg-muted">
          No moments yet. {me ? "Share the first one from your feed." : "Sign in and share one."}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {posts.map(p => (
            <Link key={p.id} href={`/p/${p.id}`} className="relative group rounded-xl overflow-hidden hairline block">
              {p.mediaType === "video" ? (
                <video src={p.mediaUrl!} className="w-full aspect-square object-cover" muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.mediaUrl!} alt="" className="w-full aspect-square object-cover" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                <div className="text-xs font-medium truncate">{p.author.profile?.displayName ?? p.author.username}</div>
                <div className="text-[10px] text-fg-dim">♥ {p._count.likes} · 💬 {p._count.comments}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

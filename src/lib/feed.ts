import { prisma } from "@/lib/prisma";

/**
 * Personalized feed ranking (v0).
 *
 * Starts simple and transparent so it is tunable and debuggable. Later this
 * becomes a background-scored feed with embeddings; the shape of the result
 * stays stable.
 *
 * Score = recency_decay
 *       + 1.5 * (author_is_followed)
 *       + 1.2 * (game_is_followed)
 *       + 1.0 * (community_is_joined)
 *       + 0.3 * log(1 + likes)
 *       + 0.2 * log(1 + comments)
 */
export async function getHomeFeed(userId: string | null, take = 30) {
  const [followedUserIds, followedGameIds, joinedCommunityIds] = userId
    ? await Promise.all([
        prisma.follow.findMany({ where: { followerId: userId }, select: { followingId: true } }).then(r => r.map(x => x.followingId)),
        prisma.userGame.findMany({ where: { userId }, select: { gameId: true } }).then(r => r.map(x => x.gameId)),
        prisma.communityMember.findMany({ where: { userId }, select: { communityId: true } }).then(r => r.map(x => x.communityId)),
      ])
    : [[], [], []];

  const candidates = await prisma.post.findMany({
    where: { visibility: "public" },
    orderBy: { createdAt: "desc" },
    take: take * 4,
    include: {
      author: { include: { profile: true } },
      game: true,
      community: true,
      _count: { select: { likes: true, comments: true } },
      likes: userId ? { where: { userId }, select: { id: true } } : false,
      bookmarks: userId ? { where: { userId }, select: { id: true } } : false,
    },
  });

  const now = Date.now();
  const scored = candidates.map(p => {
    const ageHours = (now - p.createdAt.getTime()) / 36e5;
    const recency = 1 / Math.pow(1 + ageHours / 12, 1.3);
    let s = recency;
    if (followedUserIds.includes(p.authorId)) s += 1.5;
    if (p.gameId && followedGameIds.includes(p.gameId)) s += 1.2;
    if (p.communityId && joinedCommunityIds.includes(p.communityId)) s += 1.0;
    s += 0.3 * Math.log(1 + p._count.likes);
    s += 0.2 * Math.log(1 + p._count.comments);
    return { post: p, score: s };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, take).map(x => x.post);
}

export function hashtagsOf(body: string): string[] {
  const out = new Set<string>();
  const re = /#([a-z0-9_]{2,30})/gi;
  let m;
  while ((m = re.exec(body))) out.add(m[1].toLowerCase());
  return [...out];
}

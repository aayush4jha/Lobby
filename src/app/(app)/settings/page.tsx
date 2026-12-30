import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { SettingsForm } from "./SettingsForm";

export default async function SettingsPage() {
  const me = await requireUser();
  const [games, platforms, userGames, userPlatforms] = await Promise.all([
    prisma.game.findMany({ orderBy: { title: "asc" } }),
    prisma.platform.findMany(),
    prisma.userGame.findMany({ where: { userId: me.id }, select: { gameId: true } }),
    prisma.userPlatform.findMany({ where: { userId: me.id }, select: { platformId: true } }),
  ]);

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <h1 className="font-display text-2xl font-bold">Settings</h1>
      <SettingsForm
        initial={{
          displayName: me.profile?.displayName ?? me.username,
          bio: me.profile?.bio ?? "",
          location: me.profile?.location ?? "",
          avatarUrl: me.profile?.avatarUrl ?? "",
          coverUrl: me.profile?.coverUrl ?? "",
          audience: (me.profile?.audienceType as "player" | "viewer" | "both" | undefined) ?? "both",
          gameIds: userGames.map(g => g.gameId),
          platformIds: userPlatforms.map(p => p.platformId),
        }}
        games={games.map(g => ({ id: g.id, title: g.title }))}
        platforms={platforms.map(p => ({ id: p.id, name: p.name }))}
      />
    </div>
  );
}

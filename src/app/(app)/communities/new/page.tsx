import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { NewCommunityForm } from "./NewCommunityForm";

export default async function NewCommunityPage() {
  await requireUser();
  const games = await prisma.game.findMany({ orderBy: { title: "asc" } });
  return (
    <div className="max-w-xl mx-auto">
      <h1 className="font-display text-2xl font-bold mb-6">Create a community</h1>
      <NewCommunityForm games={games.map(g => ({ id: g.id, title: g.title }))} />
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { NewMessageForm } from "./NewMessageForm";

export default async function NewMessagePage({ searchParams }: { searchParams: { to?: string } }) {
  const me = await requireUser();
  const candidates = await prisma.user.findMany({
    where: { id: { not: me.id } },
    include: { profile: true },
    orderBy: { createdAt: "asc" },
    take: 50,
  });
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <h1 className="font-display text-2xl font-bold">New message</h1>
      <NewMessageForm
        presetUsername={searchParams.to ?? ""}
        users={candidates.map(u => ({
          id: u.id,
          username: u.username,
          displayName: u.profile?.displayName ?? u.username,
          avatarUrl: u.profile?.avatarUrl ?? null,
        }))}
      />
    </div>
  );
}

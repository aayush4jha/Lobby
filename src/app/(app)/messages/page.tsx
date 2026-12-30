import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const me = await requireUser();
  const memberships = await prisma.conversationMember.findMany({
    where: { userId: me.id },
    include: {
      conversation: {
        include: {
          members: { include: { user: { include: { profile: true } } } },
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });
  memberships.sort((a, b) => {
    const ta = a.conversation.messages[0]?.createdAt.getTime() ?? 0;
    const tb = b.conversation.messages[0]?.createdAt.getTime() ?? 0;
    return tb - ta;
  });

  return (
    <div className="pb-20 lg:pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Messages</h1>
        <Link href="/messages/new" className="rounded-xl bg-accent text-white px-3 py-2 text-sm font-medium">New message</Link>
      </div>
      {memberships.length === 0 ? (
        <div className="rounded-2xl bg-bg-card hairline shadow-card p-10 text-center text-fg-muted">
          No conversations yet. Start one from someone&rsquo;s profile.
        </div>
      ) : (
        <div className="rounded-2xl bg-bg-card hairline shadow-card divide-y divide-border-subtle">
          {memberships.map(m => {
            const other = m.conversation.members.find(mm => mm.userId !== me.id)?.user;
            const last = m.conversation.messages[0];
            return (
              <Link key={m.conversationId} href={`/messages/${m.conversationId}`} className="flex items-center gap-3 p-4 hover:bg-bg-hover">
                <Avatar src={other?.profile?.avatarUrl ?? null} alt={other?.profile?.displayName ?? other?.username ?? "user"} size={40} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{other?.profile?.displayName ?? other?.username}</div>
                  <div className="text-sm text-fg-muted truncate">{last?.body ?? "No messages yet"}</div>
                </div>
                {last && <div className="text-xs text-fg-dim">{relTime(last.createdAt)}</div>}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function relTime(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return Math.floor(s / 60) + "m";
  if (s < 86400) return Math.floor(s / 3600) + "h";
  return d.toLocaleDateString();
}

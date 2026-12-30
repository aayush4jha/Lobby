import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/ui/Card";
import { ChatView } from "./ChatView";

export const dynamic = "force-dynamic";

export default async function ConversationPage({ params }: { params: { id: string } }) {
  const me = await requireUser();
  const member = await prisma.conversationMember.findUnique({
    where: { conversationId_userId: { conversationId: params.id, userId: me.id } },
  });
  if (!member) notFound();

  const conv = await prisma.conversation.findUnique({
    where: { id: params.id },
    include: {
      members: { include: { user: { include: { profile: true } } } },
      messages: { orderBy: { createdAt: "asc" }, take: 100 },
    },
  });
  if (!conv) notFound();

  const other = conv.members.find(m => m.userId !== me.id)?.user;

  await prisma.conversationMember.update({
    where: { conversationId_userId: { conversationId: conv.id, userId: me.id } },
    data: { lastReadAt: new Date() },
  });

  return (
    <div className="pb-20 lg:pb-6">
      <Link href="/messages" className="text-sm text-fg-muted hover:text-fg">← All messages</Link>
      <div className="rounded-2xl bg-bg-card hairline shadow-card overflow-hidden mt-3 flex flex-col h-[72vh]">
        <header className="p-3 flex items-center gap-3 border-b border-border-subtle">
          <Link href={`/u/${other?.username ?? ""}`}>
            <Avatar src={other?.profile?.avatarUrl ?? null} alt={other?.profile?.displayName ?? other?.username ?? ""} size={36} />
          </Link>
          <div className="min-w-0">
            <Link href={`/u/${other?.username ?? ""}`} className="font-medium hover:underline truncate block">
              {other?.profile?.displayName ?? other?.username}
            </Link>
            <div className="text-xs text-fg-dim">@{other?.username}</div>
          </div>
        </header>
        <ChatView
          conversationId={conv.id}
          meId={me.id}
          initial={conv.messages.map(m => ({
            id: m.id,
            body: m.body,
            senderId: m.senderId,
            createdAt: m.createdAt.toISOString(),
          }))}
        />
      </div>
    </div>
  );
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";

export async function GET() {
  const me = await currentUser();
  if (!me) return NextResponse.json({ notifications: 0, messages: 0 });
  const [notifications, conversations] = await Promise.all([
    prisma.notification.count({ where: { recipientId: me.id, read: false } }),
    prisma.conversationMember.findMany({
      where: { userId: me.id },
      select: {
        conversationId: true,
        lastReadAt: true,
        conversation: { select: { messages: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true, senderId: true } } } },
      },
    }),
  ]);
  const unreadConversations = conversations.filter(c => {
    const last = c.conversation.messages[0];
    if (!last) return false;
    if (last.senderId === me.id) return false;
    return !c.lastReadAt || last.createdAt > c.lastReadAt;
  }).length;
  return NextResponse.json({ notifications, messages: unreadConversations });
}

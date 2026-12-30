import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  otherUserId: z.string(),
  firstMessage: z.string().min(1).max(2000),
});

export async function POST(req: Request) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());
  if (data.otherUserId === me.id) return NextResponse.json({ error: "Cannot DM yourself" }, { status: 400 });

  const other = await prisma.user.findUnique({ where: { id: data.otherUserId } });
  if (!other) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Find an existing 1:1 conversation between the two users
  const existing = await prisma.conversation.findFirst({
    where: {
      isGroup: false,
      AND: [
        { members: { some: { userId: me.id } } },
        { members: { some: { userId: data.otherUserId } } },
      ],
    },
    include: { members: true },
  });

  const conversation = existing ?? await prisma.conversation.create({
    data: {
      isGroup: false,
      members: {
        create: [
          { userId: me.id },
          { userId: data.otherUserId },
        ],
      },
    },
  });

  const message = await prisma.message.create({
    data: { conversationId: conversation.id, senderId: me.id, body: data.firstMessage },
  });

  await prisma.notification.create({
    data: { recipientId: data.otherUserId, actorId: me.id, type: "message", entityId: conversation.id },
  });

  return NextResponse.json({ conversationId: conversation.id, messageId: message.id });
}

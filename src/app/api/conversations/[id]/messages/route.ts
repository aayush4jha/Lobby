import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({ body: z.string().min(1).max(2000) });

async function assertMember(conversationId: string, userId: string) {
  const m = await prisma.conversationMember.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
  });
  return !!m;
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  if (!(await assertMember(params.id, me.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const url = new URL(req.url);
  const after = url.searchParams.get("after");
  const where = { conversationId: params.id, ...(after ? { createdAt: { gt: new Date(after) } } : {}) };
  const messages = await prisma.message.findMany({ where, orderBy: { createdAt: "asc" }, take: 50 });

  return NextResponse.json({
    messages: messages.map(m => ({
      id: m.id,
      body: m.body,
      senderId: m.senderId,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  if (!(await assertMember(params.id, me.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const data = schema.parse(await req.json());
  const msg = await prisma.message.create({
    data: { conversationId: params.id, senderId: me.id, body: data.body },
  });

  const others = await prisma.conversationMember.findMany({
    where: { conversationId: params.id, NOT: { userId: me.id } },
    select: { userId: true },
  });
  if (others.length) {
    await prisma.notification.createMany({
      data: others.map(o => ({
        recipientId: o.userId,
        actorId: me.id,
        type: "message",
        entityId: params.id,
      })),
    });
  }

  return NextResponse.json({ id: msg.id });
}

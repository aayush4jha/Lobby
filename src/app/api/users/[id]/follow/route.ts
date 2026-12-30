import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  if (params.id === me.id) return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });

  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: me.id, followingId: params.id } },
    update: {},
    create: { followerId: me.id, followingId: params.id },
  });
  await prisma.notification.create({
    data: { recipientId: params.id, actorId: me.id, type: "follow" },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  await prisma.follow.deleteMany({ where: { followerId: me.id, followingId: params.id } });
  return NextResponse.json({ ok: true });
}

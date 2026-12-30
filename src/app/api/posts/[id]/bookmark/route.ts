import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  await prisma.bookmark.upsert({
    where: { postId_userId: { postId: params.id, userId: me.id } },
    update: {},
    create: { postId: params.id, userId: me.id },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  await prisma.bookmark.deleteMany({ where: { postId: params.id, userId: me.id } });
  return NextResponse.json({ ok: true });
}

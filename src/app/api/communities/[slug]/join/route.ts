import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function POST(_req: Request, { params }: { params: { slug: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const community = await prisma.community.findUnique({ where: { slug: params.slug } });
  if (!community) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.communityMember.upsert({
    where: { communityId_userId: { communityId: community.id, userId: me.id } },
    update: {},
    create: { communityId: community.id, userId: me.id },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { slug: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const community = await prisma.community.findUnique({ where: { slug: params.slug } });
  if (!community) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (community.ownerId === me.id) {
    return NextResponse.json({ error: "Owner cannot leave their community" }, { status: 400 });
  }
  await prisma.communityMember.deleteMany({ where: { communityId: community.id, userId: me.id } });
  return NextResponse.json({ ok: true });
}

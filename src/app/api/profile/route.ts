import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  displayName: z.string().min(1).max(60),
  bio: z.string().max(400).optional().default(""),
  location: z.string().max(80).optional().default(""),
  avatarUrl: z.string().url().or(z.literal("")).optional().default(""),
  coverUrl: z.string().url().or(z.literal("")).optional().default(""),
  audience: z.enum(["player", "viewer", "both"]),
  gameIds: z.array(z.string()),
  platformIds: z.array(z.string()),
});

export async function PATCH(req: Request) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());

  await prisma.$transaction([
    prisma.profile.update({
      where: { userId: me.id },
      data: {
        displayName: data.displayName,
        bio: data.bio || null,
        location: data.location || null,
        avatarUrl: data.avatarUrl || null,
        coverUrl: data.coverUrl || null,
        audienceType: data.audience,
      },
    }),
    prisma.userGame.deleteMany({ where: { userId: me.id } }),
    prisma.userPlatform.deleteMany({ where: { userId: me.id } }),
    ...data.gameIds.map(gameId => prisma.userGame.create({ data: { userId: me.id, gameId } })),
    ...data.platformIds.map(platformId => prisma.userPlatform.create({ data: { userId: me.id, platformId } })),
  ]);
  return NextResponse.json({ ok: true });
}

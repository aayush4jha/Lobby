import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  audience: z.enum(["player", "viewer", "both"]),
  gameIds: z.array(z.string()),
  platformIds: z.array(z.string()),
  interestIds: z.array(z.string()),
});

export async function POST(req: Request) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());

  await prisma.$transaction([
    prisma.profile.update({
      where: { userId: me.id },
      data: { onboarded: true, audienceType: data.audience },
    }),
    prisma.userGame.deleteMany({ where: { userId: me.id } }),
    prisma.userPlatform.deleteMany({ where: { userId: me.id } }),
    prisma.userInterest.deleteMany({ where: { userId: me.id } }),
    ...data.gameIds.map(gameId =>
      prisma.userGame.create({ data: { userId: me.id, gameId } })
    ),
    ...data.platformIds.map(platformId =>
      prisma.userPlatform.create({ data: { userId: me.id, platformId } })
    ),
    ...data.interestIds.map(interestId =>
      prisma.userInterest.create({ data: { userId: me.id, interestId } })
    ),
  ]);

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  slug: z.string().min(3).max(32).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(60),
  description: z.string().max(300).nullish(),
  gameId: z.string().nullish(),
  iconUrl: z.string().url().nullish(),
  coverUrl: z.string().url().nullish(),
});

export async function POST(req: Request) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());

  const existing = await prisma.community.findUnique({ where: { slug: data.slug } });
  if (existing) return NextResponse.json({ error: "Slug taken" }, { status: 409 });

  const c = await prisma.community.create({
    data: {
      slug: data.slug,
      name: data.name,
      description: data.description ?? null,
      gameId: data.gameId ?? null,
      iconUrl: data.iconUrl ?? `https://picsum.photos/seed/${data.slug}icon/200/200`,
      coverUrl: data.coverUrl ?? `https://picsum.photos/seed/${data.slug}cover/1200/400`,
      ownerId: me.id,
      members: { create: { userId: me.id } },
      moderators: { create: { userId: me.id } },
    },
  });
  return NextResponse.json({ slug: c.slug });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { hashtagsOf } from "@/lib/feed";

const schema = z.object({
  body: z.string().min(1).max(2000),
  gameId: z.string().nullish(),
  communityId: z.string().nullish(),
  mediaUrl: z.string().url().nullish(),
  mediaType: z.enum(["image", "video"]).nullish(),
});

export async function POST(req: Request) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());

  if (data.communityId) {
    const member = await prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId: data.communityId, userId: me.id } },
    });
    if (!member) {
      return NextResponse.json({ error: "Join the community before posting in it." }, { status: 403 });
    }
  }

  const hashtags = hashtagsOf(data.body).join(",");
  const post = await prisma.post.create({
    data: {
      authorId: me.id,
      body: data.body,
      gameId: data.gameId ?? null,
      communityId: data.communityId ?? null,
      mediaUrl: data.mediaUrl ?? null,
      mediaType: data.mediaType ?? null,
      hashtags: hashtags || null,
    },
  });
  return NextResponse.json({ id: post.id });
}

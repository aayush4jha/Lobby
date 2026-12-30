import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({ body: z.string().min(1).max(1000), parentId: z.string().nullish() });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const comment = await prisma.comment.create({
    data: { postId: params.id, authorId: me.id, body: data.body, parentId: data.parentId ?? null },
  });

  if (post.authorId !== me.id) {
    await prisma.notification.create({
      data: { recipientId: post.authorId, actorId: me.id, type: "comment", entityId: post.id },
    });
  }
  return NextResponse.json({ id: comment.id });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  gameId: z.string().nullish(),
  platform: z.string().max(30).optional(),
  region: z.string().max(30).optional(),
  language: z.string().max(30).optional(),
  rank: z.string().max(30).optional(),
  teamSize: z.number().int().min(2).max(10),
  note: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());
  const r = await prisma.squadRequest.create({
    data: {
      authorId: me.id,
      gameId: data.gameId ?? null,
      platform: data.platform ?? null,
      region: data.region ?? null,
      language: data.language ?? null,
      rank: data.rank ?? null,
      teamSize: data.teamSize,
      note: data.note ?? null,
    },
  });
  return NextResponse.json({ id: r.id });
}

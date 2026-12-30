import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const schema = z.object({
  entityType: z.enum(["user", "post", "comment", "community", "message"]),
  entityId: z.string(),
  reason: z.string().min(3).max(500),
});

export async function POST(req: Request) {
  let me;
  try { me = await requireUser(); } catch { return NextResponse.json({ error: "Unauthenticated" }, { status: 401 }); }
  const data = schema.parse(await req.json());
  const r = await prisma.report.create({
    data: { reporterId: me.id, ...data },
  });
  return NextResponse.json({ id: r.id });
}

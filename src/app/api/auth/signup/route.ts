import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { diceBearAvatar } from "@/lib/gameThemes";

const schema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(24).regex(/^[a-z0-9_]+$/),
  displayName: z.string().min(1).max(60),
  password: z.string().min(8).max(100),
});

export async function POST(req: Request) {
  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const email = data.email.toLowerCase();

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username: data.username }] },
  });
  if (existing) {
    return NextResponse.json(
      { error: existing.email === email ? "Email already in use" : "Username taken" },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      username: data.username,
      passwordHash,
      profile: {
        create: {
          displayName: data.displayName,
          avatarUrl: diceBearAvatar(data.username, "adventurer"),
          onboarded: false,
          audienceType: "both",
        },
      },
    },
  });

  return NextResponse.json({ id: user.id });
}

import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { GAME_THEMES, diceBearAvatar } from "../src/lib/gameThemes";

const prisma = new PrismaClient();

const PLATFORMS = [
  { slug: "pc", name: "PC" },
  { slug: "ps5", name: "PlayStation" },
  { slug: "xbox", name: "Xbox" },
  { slug: "switch", name: "Nintendo Switch" },
  { slug: "mobile", name: "Mobile" },
];

const INTERESTS = [
  { slug: "esports", label: "Esports" },
  { slug: "streaming", label: "Streaming" },
  { slug: "memes", label: "Memes & Culture" },
  { slug: "clips", label: "Highlight Clips" },
  { slug: "news", label: "Gaming News" },
  { slug: "reviews", label: "Reviews" },
  { slug: "speedruns", label: "Speedruns" },
  { slug: "indie", label: "Indie Games" },
  { slug: "retro", label: "Retro" },
  { slug: "lore", label: "Lore & Deep Dives" },
  { slug: "cosplay", label: "Cosplay & Fan Art" },
  { slug: "hardware", label: "Hardware & Tech" },
];

async function main() {
  console.log("Seeding games...");
  for (const g of GAME_THEMES) {
    await prisma.game.upsert({
      where: { slug: g.slug },
      update: {
        title: g.title,
        coverUrl: g.cover || null,
        description: g.tagline,
        genres: g.genres,
        platforms: g.platforms,
      },
      create: {
        slug: g.slug,
        title: g.title,
        coverUrl: g.cover || null,
        description: g.tagline,
        genres: g.genres,
        platforms: g.platforms,
      },
    });
  }

  console.log("Seeding platforms...");
  for (const p of PLATFORMS) {
    await prisma.platform.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }

  console.log("Seeding interests...");
  for (const i of INTERESTS) {
    await prisma.interest.upsert({ where: { slug: i.slug }, update: {}, create: i });
  }

  console.log("Seeding demo users...");
  const demoUsers = [
    { email: "nova@lobby.dev", username: "nova", displayName: "Nova Reyes", bio: "Radiant Valorant · tactical content · currently on patch grind.", games: ["valorant", "apex-legends", "counter-strike-2"], style: "adventurer" as const },
    { email: "kaito@lobby.dev", username: "kaito", displayName: "Kaito", bio: "Elden Ring no-hit runs · FromSoft lore · slow combat is real combat.", games: ["elden-ring", "the-witcher-3", "baldurs-gate-3"], style: "notionists-neutral" as const },
    { email: "zed@lobby.dev", username: "zed", displayName: "Zed", bio: "Dota 2 pubs · Immortal · coaching DM open.", games: ["dota-2", "league-of-legends"], style: "bottts-neutral" as const },
    { email: "mira@lobby.dev", username: "mira", displayName: "Mira", bio: "Cozy streams. Stardew farms. Terraria builds. Nothing on fire.", games: ["stardew-valley", "minecraft", "hollow-knight"], style: "pixel-art" as const },
    { email: "rook@lobby.dev", username: "rook", displayName: "Rook", bio: "Helldivers 2 · Managed Democracy enjoyer · yes I'm the one dropping on you.", games: ["helldivers-2", "palworld"], style: "adventurer-neutral" as const },
    { email: "echo@lobby.dev", username: "echo", displayName: "Echo", bio: "GTA RP · roleplay servers · character creator forever stuck on sliders.", games: ["gta-v", "red-dead-redemption-2"], style: "adventurer" as const },
  ];

  for (const u of demoUsers) {
    const passwordHash = await bcrypt.hash("password123", 10);
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        username: u.username,
        passwordHash,
        profile: {
          create: {
            displayName: u.displayName,
            bio: u.bio,
            avatarUrl: diceBearAvatar(u.username, u.style),
            coverUrl: null,
            onboarded: true,
            audienceType: "both",
          },
        },
      },
    });
    for (const gameSlug of u.games) {
      const game = await prisma.game.findUnique({ where: { slug: gameSlug } });
      if (game) {
        await prisma.userGame.upsert({
          where: { userId_gameId: { userId: user.id, gameId: game.id } },
          update: {},
          create: { userId: user.id, gameId: game.id },
        });
      }
    }
  }

  console.log("Seeding communities...");
  const owner = await prisma.user.findUnique({ where: { username: "nova" } });
  if (owner) {
    const communitiesData = [
      { slug: "valorant-india", name: "Valorant India", description: "VCT, scrims, and the Indian pro scene.", game: "valorant" },
      { slug: "elden-ring-lore", name: "Elden Ring Lore", description: "Theories, item descriptions, and the stars above.", game: "elden-ring" },
      { slug: "fps-general", name: "FPS General", description: "Aim, movement, and the eternal mouse vs controller debate.", game: null },
      { slug: "cozy-gaming", name: "Cozy Gaming", description: "Stardew, Hollow Knight, gentle vibes only.", game: "stardew-valley" },
      { slug: "helldivers", name: "Helldivers HQ", description: "For Super Earth. Drop coordinates in thread.", game: "helldivers-2" },
      { slug: "soulsborne", name: "Soulsborne", description: "FromSoft everything. Die, learn, die better.", game: "elden-ring" },
    ];
    for (const c of communitiesData) {
      const game = c.game ? await prisma.game.findUnique({ where: { slug: c.game } }) : null;
      await prisma.community.upsert({
        where: { slug: c.slug },
        update: {
          name: c.name,
          description: c.description,
          iconUrl: null,
          coverUrl: null,
          gameId: game?.id ?? null,
        },
        create: {
          slug: c.slug,
          name: c.name,
          description: c.description,
          iconUrl: null,
          coverUrl: null,
          gameId: game?.id ?? null,
          ownerId: owner.id,
        },
      });
      const community = await prisma.community.findUnique({ where: { slug: c.slug } });
      if (community) {
        await prisma.communityMember.upsert({
          where: { communityId_userId: { communityId: community.id, userId: owner.id } },
          update: {},
          create: { communityId: community.id, userId: owner.id },
        });
      }
    }
  }

  console.log("Seeding posts...");
  // Wipe prior sample posts so re-seeding doesn't duplicate
  await prisma.post.deleteMany({ where: { author: { email: { in: demoUsers.map(u => u.email) } } } });

  const users = Object.fromEntries(
    (await prisma.user.findMany({ where: { email: { in: demoUsers.map(u => u.email) } } })).map(u => [u.username, u])
  );
  const games = Object.fromEntries(
    (await prisma.game.findMany()).map(g => [g.slug, g])
  );
  const communities = Object.fromEntries(
    (await prisma.community.findMany()).map(c => [c.slug, c])
  );

  const samplePosts = [
    { author: "nova", body: "1v4 clutch on Haven B. Still shaking. #valorant #clutch", game: "valorant", community: "valorant-india" },
    { author: "nova", body: "Immortal 2 climb update: sleep schedule is cooked, aim is cooked, chat is cooked. Worth it.", game: "valorant", community: "valorant-india" },
    { author: "kaito", body: "Theory: Marika and Radagon are not two sides — they're three. Hear me out. #eldenring #lore", game: "elden-ring", community: "elden-ring-lore" },
    { author: "kaito", body: "No-hit Malenia on second phase. Rhythm matters more than roll iframes. Thread incoming.", game: "elden-ring", community: "soulsborne" },
    { author: "mira", body: "Farming layout for Stardew year 3 — kegs vs preserves jars after community center. #cozy", game: "stardew-valley", community: "cozy-gaming" },
    { author: "mira", body: "Hollow Knight White Palace cleared without charms. Pogo rhythm is everything.", game: "hollow-knight", community: "cozy-gaming" },
    { author: "zed", body: "Turbo mode changed how I think about Dota. Fight me.", game: "dota-2", community: null },
    { author: "zed", body: "LoL supports carry harder than ADCs now. Not an opinion, a fact pattern.", game: "league-of-legends", community: null },
    { author: "rook", body: "Diver down on Helldive difficulty. If you see the orbital laser, it was me. For Super Earth.", game: "helldivers-2", community: "helldivers" },
    { author: "rook", body: "Palworld + Helldivers in one week. My thumbs filed a complaint.", game: "palworld", community: null },
    { author: "echo", body: "GTA RP server auditions tonight. Character backstory: ex-courier turned detective. Judging you.", game: "gta-v", community: null },
    { author: "echo", body: "RDR2 photo mode is a first-person shooter for grief.", game: "red-dead-redemption-2", community: null },
  ];

  for (const p of samplePosts) {
    const u = users[p.author];
    if (!u) continue;
    await prisma.post.create({
      data: {
        authorId: u.id,
        body: p.body,
        gameId: p.game ? games[p.game]?.id ?? null : null,
        communityId: p.community ? communities[p.community]?.id ?? null : null,
        mediaUrl: p.game && games[p.game]?.coverUrl ? games[p.game].coverUrl : null,
        mediaType: p.game && games[p.game]?.coverUrl ? "image" : null,
      },
    });
  }

  // Follow graph: everyone follows nova, kaito follows rook etc.
  console.log("Seeding follows...");
  const nova = users["nova"];
  if (nova) {
    for (const other of Object.values(users)) {
      if (other.id === nova.id) continue;
      await prisma.follow.upsert({
        where: { followerId_followingId: { followerId: other.id, followingId: nova.id } },
        update: {},
        create: { followerId: other.id, followingId: nova.id },
      });
    }
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

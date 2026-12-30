import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const GAMES = [
  { slug: "valorant", title: "Valorant", genres: "FPS,Tactical", platforms: "pc", coverUrl: "https://picsum.photos/seed/valorant/800/450" },
  { slug: "league-of-legends", title: "League of Legends", genres: "MOBA", platforms: "pc", coverUrl: "https://picsum.photos/seed/lol/800/450" },
  { slug: "fortnite", title: "Fortnite", genres: "Battle Royale,Shooter", platforms: "pc,ps5,xbox,switch,mobile", coverUrl: "https://picsum.photos/seed/fortnite/800/450" },
  { slug: "csgo", title: "Counter-Strike 2", genres: "FPS,Tactical", platforms: "pc", coverUrl: "https://picsum.photos/seed/cs2/800/450" },
  { slug: "elden-ring", title: "Elden Ring", genres: "RPG,Soulslike", platforms: "pc,ps5,xbox", coverUrl: "https://picsum.photos/seed/eldenring/800/450" },
  { slug: "minecraft", title: "Minecraft", genres: "Sandbox,Survival", platforms: "pc,ps5,xbox,switch,mobile", coverUrl: "https://picsum.photos/seed/minecraft/800/450" },
  { slug: "apex-legends", title: "Apex Legends", genres: "Battle Royale,FPS", platforms: "pc,ps5,xbox,switch,mobile", coverUrl: "https://picsum.photos/seed/apex/800/450" },
  { slug: "genshin-impact", title: "Genshin Impact", genres: "ARPG,Gacha", platforms: "pc,ps5,mobile", coverUrl: "https://picsum.photos/seed/genshin/800/450" },
  { slug: "cyberpunk-2077", title: "Cyberpunk 2077", genres: "RPG,Open World", platforms: "pc,ps5,xbox", coverUrl: "https://picsum.photos/seed/cyberpunk/800/450" },
  { slug: "dota-2", title: "Dota 2", genres: "MOBA", platforms: "pc", coverUrl: "https://picsum.photos/seed/dota/800/450" },
  { slug: "rocket-league", title: "Rocket League", genres: "Sports", platforms: "pc,ps5,xbox,switch", coverUrl: "https://picsum.photos/seed/rl/800/450" },
  { slug: "overwatch-2", title: "Overwatch 2", genres: "FPS,Hero Shooter", platforms: "pc,ps5,xbox,switch", coverUrl: "https://picsum.photos/seed/ow2/800/450" },
  { slug: "pubg", title: "PUBG: Battlegrounds", genres: "Battle Royale", platforms: "pc,ps5,xbox,mobile", coverUrl: "https://picsum.photos/seed/pubg/800/450" },
  { slug: "bgmi", title: "BGMI", genres: "Battle Royale", platforms: "mobile", coverUrl: "https://picsum.photos/seed/bgmi/800/450" },
  { slug: "gta-v", title: "GTA V", genres: "Open World,Action", platforms: "pc,ps5,xbox", coverUrl: "https://picsum.photos/seed/gtav/800/450" },
  { slug: "the-witcher-3", title: "The Witcher 3", genres: "RPG,Open World", platforms: "pc,ps5,xbox,switch", coverUrl: "https://picsum.photos/seed/witcher/800/450" },
];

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
  for (const g of GAMES) {
    await prisma.game.upsert({ where: { slug: g.slug }, update: {}, create: g });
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
    { email: "nova@lobby.dev", username: "nova", displayName: "Nova Reyes", bio: "Ranked radiant · Valorant content", games: ["valorant", "apex-legends"] },
    { email: "kaito@lobby.dev", username: "kaito", displayName: "Kaito", bio: "Elden Ring lore nerd. No-hit runs.", games: ["elden-ring", "the-witcher-3"] },
    { email: "zed@lobby.dev", username: "zed", displayName: "Zed", bio: "Dota 2 pubs, coaching DM open.", games: ["dota-2", "league-of-legends"] },
    { email: "mira@lobby.dev", username: "mira", displayName: "Mira", bio: "Streams indie games. Cozy only.", games: ["minecraft", "genshin-impact"] },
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
            avatarUrl: `https://picsum.photos/seed/${u.username}/200/200`,
            coverUrl: `https://picsum.photos/seed/${u.username}cover/1200/400`,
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
      { slug: "valorant-india", name: "Valorant India", description: "Everything VCT, scrims, and Indian pro scene.", game: "valorant" },
      { slug: "elden-ring-lore", name: "Elden Ring Lore", description: "Theories, item descriptions, and the stars above.", game: "elden-ring" },
      { slug: "fps-general", name: "FPS General", description: "Aim, movement, and the eternal mouse vs controller debate.", game: null },
      { slug: "cozy-gaming", name: "Cozy Gaming", description: "Stardew, Animal Crossing, and gentle vibes.", game: null },
    ];
    for (const c of communitiesData) {
      const game = c.game ? await prisma.game.findUnique({ where: { slug: c.game } }) : null;
      const community = await prisma.community.upsert({
        where: { slug: c.slug },
        update: {},
        create: {
          slug: c.slug,
          name: c.name,
          description: c.description,
          iconUrl: `https://picsum.photos/seed/${c.slug}icon/200/200`,
          coverUrl: `https://picsum.photos/seed/${c.slug}cover/1200/400`,
          gameId: game?.id ?? null,
          ownerId: owner.id,
        },
      });
      await prisma.communityMember.upsert({
        where: { communityId_userId: { communityId: community.id, userId: owner.id } },
        update: {},
        create: { communityId: community.id, userId: owner.id },
      });
    }
  }

  console.log("Seeding posts...");
  const valorantCom = await prisma.community.findUnique({ where: { slug: "valorant-india" } });
  const eldenCom = await prisma.community.findUnique({ where: { slug: "elden-ring-lore" } });
  const nova = await prisma.user.findUnique({ where: { username: "nova" } });
  const kaito = await prisma.user.findUnique({ where: { username: "kaito" } });
  const mira = await prisma.user.findUnique({ where: { username: "mira" } });
  const zed = await prisma.user.findUnique({ where: { username: "zed" } });

  const valorant = await prisma.game.findUnique({ where: { slug: "valorant" } });
  const elden = await prisma.game.findUnique({ where: { slug: "elden-ring" } });

  const samplePosts = [
    { authorId: nova?.id, body: "1v4 clutch on Haven split B. Still shaking.", gameId: valorant?.id, communityId: valorantCom?.id, mediaUrl: "https://picsum.photos/seed/clutch/800/450", mediaType: "image" },
    { authorId: kaito?.id, body: "Theory: Marika and Radagon are not just two sides — they're three. Here's why.", gameId: elden?.id, communityId: eldenCom?.id },
    { authorId: mira?.id, body: "Building a glass greenhouse for the first time in Minecraft. Advice welcome.", mediaUrl: "https://picsum.photos/seed/greenhouse/800/450", mediaType: "image" },
    { authorId: zed?.id, body: "Turbo mode changed how I think about Dota. Fight me." },
    { authorId: nova?.id, body: "Sleep schedule: ruined. Rank: Immortal 2. Worth it." },
  ];

  for (const p of samplePosts) {
    if (!p.authorId) continue;
    await prisma.post.create({
      data: {
        authorId: p.authorId,
        body: p.body,
        gameId: p.gameId ?? null,
        communityId: p.communityId ?? null,
        mediaUrl: p.mediaUrl ?? null,
        mediaType: p.mediaType ?? null,
      },
    });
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

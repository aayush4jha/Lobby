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
  { slug: "mobile-gaming", label: "Mobile Gaming" },
  { slug: "coaching", label: "Coaching" },
  { slug: "lore", label: "Lore & Deep Dives" },
  { slug: "cosplay", label: "Cosplay & Fan Art" },
  { slug: "hardware", label: "Hardware & Tech" },
];

async function main() {
  console.log("Reseeding with top titles...");

  // Reset the game table to match the new canonical list exactly
  // Remove games not in the current theme list; their dependents (UserGame,
  // Community.gameId nullable) are handled by onDelete SetNull/Cascade.
  const slugs = GAME_THEMES.map(g => g.slug);
  await prisma.game.deleteMany({ where: { slug: { notIn: slugs } } });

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
    { email: "nova@lobby.dev",   username: "nova",   displayName: "Nova Reyes", bio: "Valorant Radiant · BGMI top 500 · scrim grind.", games: ["valorant", "bgmi", "apex-legends"], style: "adventurer" as const },
    { email: "rio@lobby.dev",    username: "rio",    displayName: "Rio",        bio: "Free Fire Booyah machine. Mumbai-based. DMs for duos.",   games: ["free-fire", "cod-mobile", "bgmi"], style: "adventurer-neutral" as const },
    { email: "kaizen@lobby.dev", username: "kaizen", displayName: "Kaizen",     bio: "GTA RP · Roblox dev · the pink-haired chaos agent.",       games: ["gta-v", "roblox", "minecraft"], style: "notionists-neutral" as const },
    { email: "pixel@lobby.dev",  username: "pixel",  displayName: "Pixel",      bio: "Minecraft megabuilder · Among Us lobby host · cozy only.", games: ["minecraft", "among-us", "roblox"], style: "pixel-art" as const },
    { email: "golazo@lobby.dev", username: "golazo", displayName: "Golazo",     bio: "eFootball & EA FC 24 pro player. Managerial brain.",       games: ["efootball", "ea-fc-24"], style: "adventurer" as const },
    { email: "zed@lobby.dev",    username: "zed",    displayName: "Zed",        bio: "Dota 2 Immortal · LoL Diamond · Mobile Legends Mythic.",   games: ["dota-2", "league-of-legends", "mobile-legends"], style: "bottts-neutral" as const },
    { email: "ghost@lobby.dev",  username: "ghost",  displayName: "Ghost",      bio: "Warzone Nuke · 1v1 me · no sniping, ok maybe sniping.",     games: ["cod-warzone", "cod-mobile", "pubg"], style: "adventurer-neutral" as const },
    { email: "trail@lobby.dev",  username: "trail",  displayName: "Trail",      bio: "Genshin + Honkai: Star Rail. 50/50 lost 74 times. Still here.", games: ["genshin-impact", "honkai-star-rail"], style: "notionists-neutral" as const },
  ];

  for (const u of demoUsers) {
    const passwordHash = await bcrypt.hash("password123", 10);
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        profile: {
          update: {
            displayName: u.displayName,
            bio: u.bio,
            avatarUrl: diceBearAvatar(u.username, u.style),
          },
        },
      },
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
    // Wipe + reset this user's games to match current theme list
    await prisma.userGame.deleteMany({ where: { userId: user.id } });
    for (const gameSlug of u.games) {
      const game = await prisma.game.findUnique({ where: { slug: gameSlug } });
      if (game) {
        await prisma.userGame.create({ data: { userId: user.id, gameId: game.id } });
      }
    }
  }

  console.log("Seeding communities...");
  const owner = await prisma.user.findUnique({ where: { username: "nova" } });
  if (owner) {
    const communitiesData = [
      { slug: "bgmi-india",        name: "BGMI India",         description: "Every squad, every map. Scrims, tournaments, Erangel memes.", game: "bgmi" },
      { slug: "free-fire-booyah",  name: "Free Fire · Booyah", description: "FF squads, custom rooms, and the daily meta patch rants.",   game: "free-fire" },
      { slug: "valorant-india",    name: "Valorant India",     description: "VCT, scrims, and the Indian pro scene.",                      game: "valorant" },
      { slug: "gta-rp",            name: "GTA RP",             description: "Roleplay servers, character runs, and the cutscene thread.", game: "gta-v" },
      { slug: "minecraft-builders",name: "Minecraft Builders", description: "Megabases, redstone, SMPs. Drop your coordinates.",           game: "minecraft" },
      { slug: "efootball-india",   name: "eFootball India",    description: "Legends, master league, friendlies. Score for the badge.",    game: "efootball" },
      { slug: "warzone-ops",       name: "Warzone Ops",        description: "Rebirth, resurgence, loadout threads, meta guns only.",       game: "cod-warzone" },
      { slug: "clash-gang",        name: "Clash Gang",         description: "Clash Royale + CoC. Deck builds, war strategy, elixir memes.", game: "clash-royale" },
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

  const samplePosts: { author: string; body: string; game: string | null; community: string | null }[] = [
    { author: "nova",   body: "1v4 clutch on Haven B. Defuse at 0.3. Still shaking. #valorant",                    game: "valorant",         community: "valorant-india" },
    { author: "nova",   body: "BGMI Pochinki push in solo squad. Pan kill included because God is good. #bgmi",   game: "bgmi",             community: "bgmi-india" },
    { author: "rio",    body: "Free Fire Clash Squad grind. Hit Heroic in 48 hours. Thumbs filed resignation.",   game: "free-fire",        community: "free-fire-booyah" },
    { author: "rio",    body: "COD Mobile new BR map tier list incoming tomorrow. Bring strong opinions. #codm", game: "cod-mobile",       community: null },
    { author: "kaizen", body: "GTA RP audition tonight. Backstory: ex-courier turned detective. Judge me gently.", game: "gta-v",           community: "gta-rp" },
    { author: "kaizen", body: "Built a vending machine in Roblox that actually accepts bribes. Capitalism works.", game: "roblox",          community: null },
    { author: "pixel",  body: "100-day Minecraft Hardcore megabase: full redstone tram line. Thread with screenshots incoming.", game: "minecraft", community: "minecraft-builders" },
    { author: "pixel",  body: "Among Us lobby at 10pm IST. Yes I will emergency meeting over electrical. Yes.",   game: "among-us",         community: null },
    { author: "golazo", body: "eFootball patch dropped: finally Messi feels like Messi. Short through balls meta is back.", game: "efootball", community: "efootball-india" },
    { author: "golazo", body: "EA FC 24 Pro Clubs grind. We need a GK who doesn't ragequit at 85+ minute goals.",  game: "ea-fc-24",         community: "efootball-india" },
    { author: "zed",    body: "Turbo mode changed how I think about Dota. Fight me. #dota2",                      game: "dota-2",           community: null },
    { author: "zed",    body: "Mobile Legends supports carry harder than MLBB marksmen. Not an opinion, pattern.",game: "mobile-legends",   community: null },
    { author: "ghost",  body: "Warzone Rebirth loadout: STG44 + X13 Auto. Try it before they nerf it.",           game: "cod-warzone",      community: "warzone-ops" },
    { author: "ghost",  body: "PUBG update dropped. Classic Erangel is back in ranked. Weekend plans sorted.",     game: "pubg",             community: null },
    { author: "trail",  body: "Lost the 50/50 again. Pity broken. The gacha gods have forsaken me. #genshin",     game: "genshin-impact",   community: null },
    { author: "trail",  body: "Honkai: Star Rail team comp: Firefly + Fugue + Lingsha + Robin. Clear rate: insane.", game: "honkai-star-rail", community: null },
    { author: "nova",   body: "Apex Season launches Tuesday. New legend, new map rotation, same diamond grind.",    game: "apex-legends",     community: null },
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

  console.log("Seeding follow graph...");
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
  // Cross-follows so every profile has some follower activity
  const crossFollow: [string, string][] = [
    ["rio", "ghost"], ["ghost", "rio"],
    ["zed", "golazo"], ["golazo", "zed"],
    ["pixel", "kaizen"], ["kaizen", "pixel"],
    ["trail", "nova"], ["nova", "trail"],
  ];
  for (const [a, b] of crossFollow) {
    const ua = users[a]; const ub = users[b];
    if (!ua || !ub) continue;
    await prisma.follow.upsert({
      where: { followerId_followingId: { followerId: ua.id, followingId: ub.id } },
      update: {},
      create: { followerId: ua.id, followingId: ub.id },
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

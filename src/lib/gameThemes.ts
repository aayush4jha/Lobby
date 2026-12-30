/**
 * Real game artwork from Steam CDN and per-title colour themes.
 * Games not on Steam intentionally return cover="" — the UI renders a themed
 * gradient tile for those (see <GameCover /> in components), which keeps
 * the visual language premium without hotlinking fragile third-party URLs.
 *
 * steamBase(id) builds: https://shared.steamstatic.com/store_item_assets/steam/apps/{id}/
 *   header.jpg           — 460x215 wide capsule
 *   library_600x900.jpg  — portrait capsule
 *   library_hero.jpg     — 1920x620 cinematic hero
 */

const steamBase = (id: number) => `https://shared.steamstatic.com/store_item_assets/steam/apps/${id}`;

export type GameTheme = {
  slug: string;
  title: string;
  tagline: string;
  genres: string;
  platforms: string;
  accent: string;       // hex — brand colour for UI accents on this game
  gradient: [string, string]; // from / to hex pair for themed tiles
  cover: string;        // vertical card art
  hero: string;         // wide cinematic banner
  header: string;       // smaller header image
};

const g = (
  slug: string,
  title: string,
  tagline: string,
  genres: string,
  platforms: string,
  accent: string,
  to: string,
  steamId: number | null,
): GameTheme => ({
  slug, title, tagline, genres, platforms, accent,
  gradient: [accent, to],
  cover: steamId ? `${steamBase(steamId)}/library_600x900.jpg` : "",
  hero: steamId ? `${steamBase(steamId)}/library_hero.jpg` : "",
  header: steamId ? `${steamBase(steamId)}/header.jpg` : "",
});

export const GAME_THEMES: GameTheme[] = [
  g("counter-strike-2", "Counter-Strike 2", "The next chapter.", "FPS,Tactical", "pc", "#f7a500", "#1e1a17", 730),
  g("dota-2", "Dota 2", "Are you ready?", "MOBA", "pc", "#cc2c2a", "#1a0f0a", 570),
  g("elden-ring", "Elden Ring", "Rise, Tarnished.", "RPG,Soulslike", "pc,ps5,xbox", "#d4af37", "#0e0a05", 1245620),
  g("cyberpunk-2077", "Cyberpunk 2077", "Wake up, Samurai.", "RPG,Open World", "pc,ps5,xbox", "#fcee09", "#1a0b1f", 1091500),
  g("gta-v", "Grand Theft Auto V", "Welcome to Los Santos.", "Open World,Action", "pc,ps5,xbox", "#36ca2b", "#0c1a0a", 271590),
  g("the-witcher-3", "The Witcher 3", "Wind's howling.", "RPG,Open World", "pc,ps5,xbox,switch", "#c7a676", "#120c06", 292030),
  g("apex-legends", "Apex Legends", "Legends never die.", "Battle Royale,FPS", "pc,ps5,xbox,switch,mobile", "#da292a", "#1a0b0b", 1172470),
  g("rocket-league", "Rocket League", "Boost. Score. Score.", "Sports", "pc,ps5,xbox,switch", "#00bfff", "#0a1626", 252950),
  g("baldurs-gate-3", "Baldur's Gate 3", "Gather your party.", "RPG,Turn-based", "pc,ps5,xbox", "#b6362c", "#0e0806", 1086940),
  g("stardew-valley", "Stardew Valley", "Inherit the farm.", "Simulation,Cozy", "pc,ps5,xbox,switch,mobile", "#8ad64e", "#162315", 413150),
  g("helldivers-2", "Helldivers 2", "For Super Earth.", "Co-op,Shooter", "pc,ps5", "#ffd300", "#1a1a0a", 553850),
  g("hades", "Hades", "There is no escape.", "Roguelike,Action", "pc,ps5,xbox,switch,mobile", "#ff5f1f", "#120606", 1145360),
  g("hollow-knight", "Hollow Knight", "Beneath Dirtmouth.", "Metroidvania,Indie", "pc,ps5,xbox,switch", "#4cc1ff", "#060b1a", 367520),
  g("red-dead-redemption-2", "Red Dead Redemption 2", "America, 1899.", "Open World,Action", "pc,ps5,xbox", "#bf3a2b", "#140808", 1174180),
  g("palworld", "Palworld", "Pals with firearms.", "Open World,Survival", "pc,xbox", "#5fd0e0", "#0b1a1d", 1623730),
  g("terraria", "Terraria", "Dig. Fight. Build.", "Sandbox,Adventure", "pc,ps5,xbox,switch,mobile", "#8cc152", "#111c0b", 105600),
  // Non-Steam titles — themed tiles, no external art
  g("valorant", "Valorant", "Defy the limits.", "FPS,Tactical", "pc", "#ff4655", "#0f1923", null),
  g("minecraft", "Minecraft", "Mine. Build. Survive.", "Sandbox,Survival", "pc,ps5,xbox,switch,mobile", "#5fb91a", "#0b1a06", null),
  g("fortnite", "Fortnite", "The Island calls.", "Battle Royale,Shooter", "pc,ps5,xbox,switch,mobile", "#9d39f6", "#1a0a2a", null),
  g("league-of-legends", "League of Legends", "Welcome to Summoner's Rift.", "MOBA", "pc", "#c89b3c", "#0a1a2a", null),
  g("genshin-impact", "Genshin Impact", "Step into Teyvat.", "ARPG,Gacha", "pc,ps5,mobile", "#f4c430", "#0a1a2e", null),
  g("overwatch-2", "Overwatch 2", "Never give up.", "FPS,Hero Shooter", "pc,ps5,xbox,switch", "#f89e26", "#1a0f06", null),
];

export const BY_SLUG: Record<string, GameTheme> = Object.fromEntries(GAME_THEMES.map(x => [x.slug, x]));

export function themeFor(slug?: string | null): GameTheme | null {
  if (!slug) return null;
  return BY_SLUG[slug] ?? null;
}

// DiceBear: deterministic programmatic avatars. No stock photos.
export function diceBearAvatar(seed: string, style: "adventurer" | "pixel-art" | "bottts-neutral" | "notionists-neutral" | "adventurer-neutral" = "adventurer") {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}`;
}

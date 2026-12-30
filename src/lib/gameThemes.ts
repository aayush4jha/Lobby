/**
 * Per-title artwork and colour theme. Steam headers (real cover art) are
 * used for the five Steam-native titles in this list; mobile and non-Steam
 * titles render as themed gradient + hex-pattern tiles in the game's brand
 * colour — the <GameCover /> component does both automatically.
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
  accent: string;              // brand colour for UI accents
  gradient: [string, string];  // from / to hex pair for themed tiles
  cover: string;               // vertical card art
  hero: string;                // wide cinematic banner
  header: string;              // smaller header image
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
  // The India-famous and globally massive mobile-first set
  g("bgmi",              "BGMI",                     "Rush. Clutch. Repeat.",       "Battle Royale,Mobile",          "mobile",               "#ffa500", "#1a0f03", null),
  g("free-fire",         "Free Fire",                "Booyah.",                      "Battle Royale,Mobile",          "mobile",               "#ff4e18", "#1a0806", null),
  g("valorant",          "Valorant",                 "Defy the limits.",             "FPS,Tactical",                  "pc",                    "#ff4655", "#0f1923", null),
  g("gta-v",             "GTA V",                    "Welcome to Los Santos.",       "Open World,Action",             "pc,ps5,xbox,mobile",    "#36ca2b", "#0c1a0a", 271590),
  g("minecraft",         "Minecraft",                "Mine. Build. Survive.",        "Sandbox,Survival",              "pc,ps5,xbox,switch,mobile", "#5fb91a", "#0b1a06", null),
  g("efootball",         "eFootball",                "Score for the badge.",         "Sports,Football",               "pc,ps5,xbox,mobile",    "#0066cc", "#060e1f", null),
  g("ea-fc-24",          "EA FC 24",                 "The World's Game.",            "Sports,Football",               "pc,ps5,xbox,switch,mobile", "#00c8ff", "#05121d", null),
  g("cod-mobile",        "Call of Duty: Mobile",     "Ready up.",                    "FPS,Mobile",                    "mobile",                "#ffcc00", "#1a1403", null),
  g("cod-warzone",       "Call of Duty: Warzone",    "Drop in. Last one stands.",    "Battle Royale,FPS",             "pc,ps5,xbox",           "#4a90e2", "#060f1a", null),
  g("fortnite",          "Fortnite",                 "The Island calls.",            "Battle Royale,Shooter",         "pc,ps5,xbox,switch,mobile", "#9d39f6", "#1a0a2a", null),
  g("pubg",              "PUBG: Battlegrounds",      "Winner winner.",               "Battle Royale",                 "pc,ps5,xbox,mobile",    "#f4a71d", "#1a1203", 578080),
  g("clash-royale",      "Clash Royale",             "Elixir up, deck ready.",       "Strategy,Card,Mobile",          "mobile",                "#ff3b3b", "#1a0606", null),
  g("clash-of-clans",    "Clash of Clans",           "Build. Raid. Clan.",           "Strategy,Mobile",               "mobile",                "#ffb800", "#1a1004", null),
  g("roblox",            "Roblox",                   "Powering imagination.",        "Sandbox,Multiplayer",           "pc,xbox,mobile",        "#d93434", "#1a0606", null),
  g("among-us",          "Among Us",                 "There's an impostor.",         "Social Deduction,Mobile",       "pc,switch,mobile",      "#ff1f1f", "#120306", null),
  g("league-of-legends", "League of Legends",        "Welcome to the Rift.",         "MOBA",                          "pc",                    "#c89b3c", "#0a1a2a", null),
  g("dota-2",            "Dota 2",                   "Are you ready?",               "MOBA",                          "pc",                    "#cc2c2a", "#1a0f0a", 570),
  g("mobile-legends",    "Mobile Legends: Bang Bang","5v5 MOBA, mobile.",            "MOBA,Mobile",                   "mobile",                "#1b84e5", "#061121", null),
  g("genshin-impact",    "Genshin Impact",           "Step into Teyvat.",            "ARPG,Gacha",                    "pc,ps5,mobile",         "#f4c430", "#0a1a2e", null),
  g("apex-legends",      "Apex Legends",             "Legends never die.",           "Battle Royale,FPS",             "pc,ps5,xbox,switch,mobile", "#da292a", "#1a0b0b", 1172470),
  g("counter-strike-2",  "Counter-Strike 2",         "The next chapter.",            "FPS,Tactical",                  "pc",                    "#f7a500", "#1e1a17", 730),
  g("honkai-star-rail",  "Honkai: Star Rail",        "Catch the train, Trailblazer.","ARPG,Gacha",                    "pc,ps5,mobile",         "#ff81f6", "#1a0a1a", null),
];

export const BY_SLUG: Record<string, GameTheme> = Object.fromEntries(GAME_THEMES.map(x => [x.slug, x]));

export function themeFor(slug?: string | null): GameTheme | null {
  if (!slug) return null;
  return BY_SLUG[slug] ?? null;
}

// DiceBear: deterministic programmatic avatars. No stock photos.
export function diceBearAvatar(
  seed: string,
  style: "adventurer" | "pixel-art" | "bottts-neutral" | "notionists-neutral" | "adventurer-neutral" = "adventurer",
) {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}`;
}

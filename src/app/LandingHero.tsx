"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { GAME_THEMES } from "@/lib/gameThemes";
import { GameCover, CornerBrackets, Scanlines } from "@/components/ui/GameCover";
import { Tilt, LiveDot, GridBackground } from "@/components/ui/Hud";
import { Button } from "@/components/ui/Button";
import { ArrowRight, Flame, Shield, Zap } from "lucide-react";

const FEATURED = ["elden-ring", "cyberpunk-2077", "counter-strike-2", "helldivers-2", "stardew-valley", "apex-legends", "baldurs-gate-3", "red-dead-redemption-2"];

export function LandingHero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 80]);

  return (
    <div ref={ref} className="min-h-screen bg-bg overflow-hidden">
      <header className="relative z-20 max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark />
          <span className="font-display text-xl font-black tracking-tight">LOBBY</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/explore" className="text-sm text-fg-muted hover:text-fg hidden sm:block">Explore</Link>
          <Link href="/login" className="text-sm text-fg-muted hover:text-fg">Sign in</Link>
          <Link href="/signup">
            <Button size="sm">Join Lobby <ArrowRight size={14} /></Button>
          </Link>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative">
        {/* Background art — cinematic layered covers behind the hero */}
        <div className="absolute inset-0 overflow-hidden">
          <GridBackground />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(124,92,255,0.35),transparent_60%)]" />
          <motion.div style={{ y: y1 }} className="absolute inset-0">
            <FloatingPosters />
          </motion.div>
          <Scanlines />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-28 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-bg-card/70 hairline backdrop-blur px-3 py-1 text-xs font-mono uppercase tracking-widest text-fg-muted mb-8"
          >
            <LiveDot />
            <span>Live · Season 01 · Early access</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-6xl sm:text-8xl font-black tracking-tight leading-[0.95]"
          >
            <span className="block">PRESS START</span>
            <span className="block mt-2 bg-gradient-to-r from-[#7C5CFF] via-[#ff4655] to-[#2BD4A6] bg-clip-text text-transparent">ON GAMING CULTURE.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-7 text-lg text-fg-muted max-w-xl mx-auto"
          >
            A social network for everyone who plays, watches, and lives inside games.
            Follow creators. Join communities. Post clips. Find your squad.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex items-center justify-center gap-3"
          >
            <Link href="/signup">
              <Button size="lg" className="shadow-glow">Create your gamer profile <ArrowRight size={16} /></Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="secondary">I have an account</Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-6 text-xs font-mono uppercase tracking-widest text-fg-dim"
          >
            Free forever · No paywalls · Zero tryhard
          </motion.div>
        </div>
      </section>

      {/* GAMES RAIL */}
      <section className="relative py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-8 flex items-end justify-between">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-accent">// Trending titles</div>
            <h2 className="font-display text-3xl sm:text-4xl font-black mt-2">The games people are talking about.</h2>
          </div>
          <Link href="/explore" className="text-sm text-fg-muted hover:text-fg hidden sm:inline-flex items-center gap-1">
            Browse all <ArrowRight size={14} />
          </Link>
        </div>
        <Marquee />
      </section>

      {/* THREE PILLARS */}
      <section className="relative max-w-6xl mx-auto px-6 py-20">
        <motion.div style={{ y: y2 }} className="grid md:grid-cols-3 gap-4">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="relative rounded-2xl bg-bg-card hairline p-6 group"
              style={{ background: `linear-gradient(135deg, ${p.color}15, transparent 50%)` }}
            >
              <CornerBrackets color={p.color} />
              <div className="w-10 h-10 rounded-xl grid place-items-center mb-4" style={{ background: `${p.color}20`, color: p.color }}>
                <p.icon size={18} />
              </div>
              <div className="text-xs font-mono uppercase tracking-widest" style={{ color: p.color }}>// {p.kicker}</div>
              <div className="mt-2 font-display text-xl font-bold">{p.title}</div>
              <div className="mt-2 text-sm text-fg-muted">{p.body}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA BAND */}
      <section className="relative max-w-6xl mx-auto px-6 py-24">
        <div className="relative overflow-hidden rounded-3xl hairline p-10 sm:p-14 text-center">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(800px_400px_at_50%_30%,rgba(124,92,255,0.35),transparent_60%)]" />
          <Scanlines />
          <div className="relative">
            <div className="text-xs font-mono uppercase tracking-widest text-accent">// Ready player you</div>
            <h3 className="mt-3 font-display text-4xl sm:text-5xl font-black">Your lobby is waiting.</h3>
            <p className="mt-3 text-fg-muted max-w-lg mx-auto">Thousands of gamers, one home. Free, forever.</p>
            <div className="mt-8">
              <Link href="/signup"><Button size="lg" className="shadow-glow">Enter Lobby <ArrowRight size={16} /></Button></Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 text-xs font-mono uppercase tracking-widest text-fg-dim border-t border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>© {new Date().getFullYear()} Lobby · Built for gaming culture.</div>
          <div className="flex gap-4">
            <Link href="/about">About</Link>
            <Link href="/legal/terms">Terms</Link>
            <Link href="/legal/privacy">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function LogoMark() {
  return (
    <div className="relative h-8 w-8">
      <div className="absolute inset-0 rounded-md bg-gradient-to-br from-[#7C5CFF] via-[#ff4655] to-[#2BD4A6] shadow-glow" />
      <div className="absolute inset-[3px] rounded-[4px] bg-bg grid place-items-center">
        <span className="font-display font-black text-sm">L</span>
      </div>
    </div>
  );
}

function FloatingPosters() {
  const slugs = FEATURED;
  // fixed positions so hydration is deterministic
  const positions = [
    { top: "6%",  left: "6%",  size: "w-32 sm:w-40", rot: -10, delay: 0.0 },
    { top: "8%",  left: "78%", size: "w-36 sm:w-48", rot: 9,   delay: 0.15 },
    { top: "40%", left: "2%",  size: "w-28 sm:w-36", rot: 8,   delay: 0.1 },
    { top: "46%", left: "84%", size: "w-28 sm:w-40", rot: -6,  delay: 0.2 },
    { top: "70%", left: "14%", size: "w-32 sm:w-44", rot: -12, delay: 0.05 },
    { top: "72%", left: "68%", size: "w-32 sm:w-44", rot: 10,  delay: 0.25 },
    { top: "22%", left: "40%", size: "w-24 sm:w-32", rot: 3,   delay: 0.08, dim: true },
    { top: "58%", left: "48%", size: "w-24 sm:w-32", rot: -5,  delay: 0.18, dim: true },
  ];
  return (
    <>
      {slugs.map((slug, i) => {
        const theme = GAME_THEMES.find(x => x.slug === slug)!;
        const p = positions[i % positions.length];
        return (
          <motion.div
            key={slug}
            className={`absolute ${p.size}`}
            style={{ top: p.top, left: p.left, transform: `rotate(${p.rot}deg)` }}
            initial={{ opacity: 0, y: 40, rotate: p.rot - 10 }}
            animate={{ opacity: p.dim ? 0.25 : 0.6, y: 0, rotate: p.rot }}
            transition={{ duration: 0.9, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6 + (i % 3), repeat: Infinity, ease: "easeInOut" }}
              className="aspect-[2/3] rounded-xl overflow-hidden ring-1 ring-white/10 shadow-2xl"
            >
              <GameCover theme={theme} variant="portrait" overlay />
            </motion.div>
          </motion.div>
        );
      })}
    </>
  );
}

function Marquee() {
  const items = GAME_THEMES.slice(0, 12);
  return (
    <div className="relative">
      <div aria-hidden className="pointer-events-none absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-bg to-transparent z-10" />
      <div aria-hidden className="pointer-events-none absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-bg to-transparent z-10" />
      <div className="overflow-hidden">
        <motion.div
          className="flex gap-4"
          animate={{ x: [0, -1600] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {[...items, ...items].map((theme, i) => (
            <Tilt key={i} className="shrink-0">
              <Link href={`/g/${theme.slug}`} className="block w-44 sm:w-56">
                <div className="relative aspect-[2/3] rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-card">
                  <GameCover theme={theme} variant="portrait" />
                  <CornerBrackets color={theme.accent} />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="text-xs font-mono uppercase tracking-widest" style={{ color: theme.accent }}>// {theme.genres.split(",")[0]}</div>
                    <div className="font-display font-black text-base mt-1 drop-shadow">{theme.title}</div>
                  </div>
                </div>
              </Link>
            </Tilt>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

const PILLARS = [
  {
    kicker: "Gaming identity",
    title: "A profile that plays.",
    body: "Your games, your platforms, your highlights. Not just an avatar — a gamer card people can actually read.",
    color: "#7C5CFF",
    icon: Shield,
  },
  {
    kicker: "Communities",
    title: "Where real threads live.",
    body: "Game-specific circles with moderators. Fewer takes, more gameplay. Good discussion, not noise.",
    color: "#ff4655",
    icon: Flame,
  },
  {
    kicker: "Clips that travel",
    title: "Post once. Reach the right lobby.",
    body: "Tag the game, tag the community. The feed routes your clip to the people who care.",
    color: "#2BD4A6",
    icon: Zap,
  },
] as const;

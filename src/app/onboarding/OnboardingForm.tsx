"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { Check } from "lucide-react";
import { themeFor } from "@/lib/gameThemes";
import { GameCover, CornerBrackets } from "@/components/ui/GameCover";

type Item = { id: string; title?: string; label?: string; name?: string; slug?: string; coverUrl?: string | null };

export function OnboardingForm({ games, platforms, interests }: { games: Item[]; platforms: Item[]; interests: Item[] }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [audience, setAudience] = useState<"player" | "viewer" | "both">("both");
  const [pickedGames, setPickedGames] = useState<Set<string>>(new Set());
  const [pickedPlatforms, setPickedPlatforms] = useState<Set<string>>(new Set());
  const [pickedInterests, setPickedInterests] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id); else next.add(id);
    setter(next);
  };

  const submit = async () => {
    setSubmitting(true);
    await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        audience,
        gameIds: [...pickedGames],
        platformIds: [...pickedPlatforms],
        interestIds: [...pickedInterests],
      }),
    });
    router.push("/home");
    router.refresh();
  };

  return (
    <div className="rounded-2xl bg-bg-card hairline shadow-card p-6 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold">
          {step === 1 && "How do you game?"}
          {step === 2 && "What do you play?"}
          {step === 3 && "On which platforms?"}
          {step === 4 && "What do you care about?"}
        </h1>
        <div className="text-sm text-fg-muted">Step {step} of 4</div>
      </div>

      {step === 1 && (
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { v: "player" as const, title: "I play", desc: "Mostly in-game." },
            { v: "viewer" as const, title: "I watch", desc: "Clips, streams, creators." },
            { v: "both" as const, title: "Both", desc: "Play and watch." },
          ].map(opt => (
            <button
              key={opt.v}
              onClick={() => setAudience(opt.v)}
              className={cn(
                "rounded-xl p-4 text-left hairline transition-colors",
                audience === opt.v ? "bg-accent-soft ring-1 ring-accent" : "bg-bg-elevated hover:bg-bg-hover"
              )}
            >
              <div className="font-semibold">{opt.title}</div>
              <div className="text-sm text-fg-muted mt-1">{opt.desc}</div>
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[520px] overflow-y-auto pr-2">
          {games.map(g => {
            const picked = pickedGames.has(g.id);
            const theme = themeFor(g.slug ?? "");
            const accent = theme?.accent ?? "#7C5CFF";
            return (
              <motion.button
                key={g.id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => toggle(pickedGames, setPickedGames, g.id)}
                className={cn(
                  "relative rounded-xl overflow-hidden hairline transition-all aspect-[2/3]",
                  picked ? "ring-2 ring-offset-2 ring-offset-bg-card" : "hover:ring-1 hover:ring-white/20"
                )}
                style={picked ? { ["--tw-ring-color" as string]: accent } : undefined}
              >
                <GameCover theme={theme} variant="portrait" />
                {!picked && <CornerBrackets color={accent} />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-2 left-2 right-2 text-left">
                  <div className="text-[9px] font-mono uppercase tracking-widest" style={{ color: accent }}>// {theme?.genres.split(",")[0] ?? ""}</div>
                  <div className="font-display text-sm font-black mt-0.5 leading-tight drop-shadow">{g.title}</div>
                </div>
                {picked && (
                  <div className="absolute top-2 right-2 rounded-full p-1 text-black" style={{ background: accent }}>
                    <Check size={12} />
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {step === 3 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {platforms.map(p => {
            const picked = pickedPlatforms.has(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggle(pickedPlatforms, setPickedPlatforms, p.id)}
                className={cn(
                  "rounded-xl p-4 hairline transition-colors text-left",
                  picked ? "bg-accent-soft ring-1 ring-accent" : "bg-bg-elevated hover:bg-bg-hover"
                )}
              >
                <div className="font-semibold">{p.name}</div>
              </button>
            );
          })}
        </div>
      )}

      {step === 4 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {interests.map(i => {
            const picked = pickedInterests.has(i.id);
            return (
              <button
                key={i.id}
                onClick={() => toggle(pickedInterests, setPickedInterests, i.id)}
                className={cn(
                  "rounded-xl p-3 hairline transition-colors text-left",
                  picked ? "bg-accent-soft ring-1 ring-accent" : "bg-bg-elevated hover:bg-bg-hover"
                )}
              >
                <div className="text-sm font-medium">{i.label}</div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep(s => Math.max(1, s - 1))}
          disabled={step === 1}
        >
          Back
        </Button>
        {step < 4 ? (
          <Button onClick={() => setStep(s => s + 1)}>Continue</Button>
        ) : (
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Finishing..." : "Enter Lobby"}
          </Button>
        )}
      </div>
    </div>
  );
}

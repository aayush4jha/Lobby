"use client";

import { cn } from "@/lib/cn";
import type { GameTheme } from "@/lib/gameThemes";
import { useState } from "react";

/**
 * Renders a game's cover art when a Steam URL is present; otherwise a
 * themed gradient tile with the title in display type. Also falls back
 * to the themed tile if the image fails to load at runtime.
 */
export function GameCover({
  theme,
  variant = "portrait",
  className,
  overlay = true,
  children,
}: {
  theme: GameTheme | null;
  variant?: "portrait" | "hero" | "header";
  className?: string;
  overlay?: boolean;
  children?: React.ReactNode;
}) {
  const [errored, setErrored] = useState(false);
  const src = theme ? (variant === "hero" ? theme.hero : variant === "header" ? theme.header : theme.cover) : "";
  const showTile = !theme || !src || errored;

  if (showTile) {
    return (
      <div
        className={cn("relative overflow-hidden rounded-xl", className)}
        style={theme ? { background: `linear-gradient(135deg, ${theme.gradient[0]} 0%, ${theme.gradient[1]} 100%)` } : undefined}
      >
        <svg className="absolute inset-0 w-full h-full opacity-20 mix-blend-overlay" aria-hidden>
          <defs>
            <pattern id={`hex-${theme?.slug ?? "x"}`} width="24" height="28" patternUnits="userSpaceOnUse">
              <polygon points="12,0 24,7 24,21 12,28 0,21 0,7" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#hex-${theme?.slug ?? "x"})`} />
        </svg>
        {theme && (
          <div className="absolute inset-0 flex items-end p-3">
            <div>
              <div className="font-display text-lg sm:text-xl font-black leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                {theme.title}
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest opacity-80 mt-0.5">
                {theme.tagline}
              </div>
            </div>
          </div>
        )}
        {children}
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden rounded-xl", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={theme?.title ?? ""}
        className="absolute inset-0 w-full h-full object-cover"
        onError={() => setErrored(true)}
      />
      {overlay && <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />}
      {children}
    </div>
  );
}

export function CornerBrackets({ color = "currentColor", className }: { color?: string; className?: string }) {
  return (
    <>
      <span aria-hidden className={cn("pointer-events-none absolute top-1 left-1 w-3 h-3 border-t border-l", className)} style={{ borderColor: color }} />
      <span aria-hidden className={cn("pointer-events-none absolute top-1 right-1 w-3 h-3 border-t border-r", className)} style={{ borderColor: color }} />
      <span aria-hidden className={cn("pointer-events-none absolute bottom-1 left-1 w-3 h-3 border-b border-l", className)} style={{ borderColor: color }} />
      <span aria-hidden className={cn("pointer-events-none absolute bottom-1 right-1 w-3 h-3 border-b border-r", className)} style={{ borderColor: color }} />
    </>
  );
}

export function Scanlines({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay", className)}
      style={{
        backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.4) 0 1px, transparent 1px 3px)",
      }}
    />
  );
}

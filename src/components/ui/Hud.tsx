"use client";

import { motion, type HTMLMotionProps, useReducedMotion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { cn } from "@/lib/cn";
import { useRef } from "react";

/**
 * HudPanel — angular-clipped container used for key cards. Reads as a game HUD
 * element without losing legibility. Keeps a hairline + subtle inner glow.
 */
export function HudPanel({ className, children, ...rest }: { className?: string; children: React.ReactNode } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative bg-bg-card hairline shadow-card",
        "rounded-2xl",
        className
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Tilt — a card that reacts to pointer motion like a trading card. Kept
 * subtle (max 6deg) so it still feels like a social-feed item.
 */
export function Tilt({ children, className, max = 6 }: { children: React.ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [max, -max]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-max, max]), { stiffness: 200, damping: 20 });

  if (reduce) return <div className={className}>{children}</div>;

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => { mx.set(0.5); my.set(0.5); };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className={cn("transform-gpu will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Glow border — a soft gradient glow behind interactive elements that
 * intensifies on hover.
 */
export function GlowBorder({ color = "#7C5CFF", children, className }: { color?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative group/glow", className)}>
      <div
        aria-hidden
        className="absolute -inset-px rounded-2xl opacity-40 group-hover/glow:opacity-100 transition-opacity blur-md"
        style={{ background: `linear-gradient(135deg, ${color}66, transparent 60%)` }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

export function GridBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, rgba(124,92,255,0.14) 1px, transparent 0)",
        backgroundSize: "24px 24px",
        maskImage: "radial-gradient(ellipse 60% 50% at 50% 30%, black, transparent 80%)",
      }}
    />
  );
}

export function LiveDot({ color = "#2BD4A6", className }: { color?: string; className?: string }) {
  return (
    <span className={cn("relative inline-flex", className)}>
      <span aria-hidden className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ background: color }} />
      <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: color }} />
    </span>
  );
}

export function ChromaticText({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("relative inline-block", className)}>
      <span aria-hidden className="absolute inset-0 text-[#ff00a8] mix-blend-screen translate-x-[1px]">{children}</span>
      <span aria-hidden className="absolute inset-0 text-[#00e1ff] mix-blend-screen -translate-x-[1px]">{children}</span>
      <span className="relative">{children}</span>
    </span>
  );
}

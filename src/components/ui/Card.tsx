import { cn } from "@/lib/cn";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-2xl bg-bg-card hairline shadow-card", className)}>
      {children}
    </div>
  );
}

export function Avatar({ src, alt, size = 40, className, ring = true }: { src?: string | null; alt: string; size?: number; className?: string; ring?: boolean }) {
  const initials = alt.split(" ").map(s => s[0]).join("").slice(0, 2).toUpperCase();
  const base = "rounded-full object-cover bg-gradient-to-br from-accent-soft to-bg-elevated";
  if (!src) {
    return (
      <div
        className={cn("flex items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-hover text-white font-semibold", ring && "ring-1 ring-white/10", className)}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
        aria-label={alt}
      >
        {initials}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={cn(base, ring && "ring-1 ring-white/10", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "accent" | "success" | "warning" }) {
  const map = {
    default: "bg-bg-hover text-fg-muted",
    accent: "bg-accent/10 text-accent",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
  };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", map[tone])}>{children}</span>;
}

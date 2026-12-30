import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";
import { Button } from "@/components/ui/Button";

export default async function LandingPage() {
  const me = await currentUser();
  if (me) redirect(me.profile?.onboarded ? "/home" : "/onboarding");

  return (
    <div className="min-h-screen bg-hero-radial">
      <header className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-success shadow-glow" />
          <span className="font-display text-xl font-bold tracking-tight">Lobby</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/login" className="text-sm text-fg-muted hover:text-fg">Sign in</Link>
          <Link href="/signup">
            <Button size="sm">Join Lobby</Button>
          </Link>
        </nav>
      </header>

      <section className="max-w-4xl mx-auto px-6 pt-24 pb-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-bg-card hairline px-3 py-1 text-xs text-fg-muted mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          Early access · building in the open
        </div>
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[1.05]">
          Where <span className="bg-gradient-to-r from-accent via-fuchsia-400 to-success bg-clip-text text-transparent">gaming</span> lives.
        </h1>
        <p className="mt-6 text-lg text-fg-muted max-w-2xl mx-auto">
          A social network for everyone who plays, watches, creates and cares about games. Follow creators, join
          communities, post clips, find your squad — one home for gaming culture.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3">
          <Link href="/signup"><Button size="lg">Create your gamer profile</Button></Link>
          <Link href="/explore"><Button size="lg" variant="secondary">Explore the feed</Button></Link>
        </div>

        <div className="mt-24 grid sm:grid-cols-3 gap-4 text-left">
          {FEATURES.map(f => (
            <div key={f.title} className="rounded-2xl bg-bg-card hairline p-5 bg-card-gradient">
              <div className="text-2xl">{f.emoji}</div>
              <div className="mt-3 font-semibold">{f.title}</div>
              <div className="mt-1 text-sm text-fg-muted">{f.body}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 text-xs text-fg-dim border-t border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>© {new Date().getFullYear()} Lobby · For gaming culture.</div>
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

const FEATURES = [
  { emoji: "🎮", title: "Your gaming identity", body: "A profile that shows who you play, what you watch, and the communities you run with." },
  { emoji: "🏟️", title: "Communities, not noise", body: "Game-specific circles with real moderation, so good threads don't drown." },
  { emoji: "📼", title: "Clips that travel", body: "Post a moment once. The right people see it — in the right community, on the right game." },
];

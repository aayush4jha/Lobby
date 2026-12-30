"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, Compass, Users, Clapperboard, Users2, MessageCircle, Bell, Search, LogOut } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/Card";

const nav = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/communities", label: "Communities", icon: Users },
  { href: "/moments", label: "Game Moments", icon: Clapperboard },
  { href: "/squad", label: "Squad Finder", icon: Users2 },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;
  const [unread, setUnread] = useState<{ notifications: number; messages: number }>({ notifications: 0, messages: 0 });

  useEffect(() => {
    if (!user) return;
    let active = true;
    const tick = async () => {
      try {
        const r = await fetch("/api/me/unread", { cache: "no-store" });
        if (!r.ok) return;
        const j = await r.json();
        if (active) setUnread(j);
      } catch {}
    };
    tick();
    const t = setInterval(tick, 20_000);
    return () => { active = false; clearInterval(t); };
  }, [user]);

  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border-subtle p-4 sticky top-0 h-screen">
        <Link href="/home" className="flex items-center gap-2 px-2 py-3 mb-4">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-[#7C5CFF] via-[#ff4655] to-[#2BD4A6] shadow-glow" />
          <span className="font-display text-xl font-black tracking-tight">LOBBY</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            const badge =
              href === "/notifications" ? unread.notifications :
              href === "/messages" ? unread.messages : 0;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  active ? "bg-accent-soft text-white" : "text-fg-muted hover:text-fg hover:bg-bg-hover"
                )}
              >
                <Icon size={18} />
                <span className="flex-1">{label}</span>
                {badge > 0 && (
                  <span className="rounded-full bg-accent text-white text-[10px] px-1.5 py-0.5 font-medium">
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          {user ? (
            <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-bg-hover">
              <Link href="/me" className="flex items-center gap-3 flex-1 min-w-0">
                <Avatar src={user.image ?? null} alt={user.name ?? "me"} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{user.name}</div>
                  <div className="text-xs text-fg-dim truncate">{user.email}</div>
                </div>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-fg-muted hover:text-fg p-1.5 rounded-md hover:bg-bg-hover"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="block w-full rounded-xl bg-accent text-white text-center py-2.5 text-sm font-medium">
              Sign in
            </Link>
          )}
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 glass border-b border-border-subtle">
          <div className="max-w-3xl mx-auto px-4 lg:px-8 h-14 flex items-center gap-3">
            <Link href="/home" className="lg:hidden flex items-center gap-2">
              <div className="h-7 w-7 rounded-md bg-gradient-to-br from-[#7C5CFF] via-[#ff4655] to-[#2BD4A6]" />
              <span className="font-display font-black">LOBBY</span>
            </Link>
            <div className="flex-1 max-w-md mx-auto">
              <SearchBar />
            </div>
          </div>
        </header>
        <div className="max-w-3xl mx-auto px-4 lg:px-8 py-6">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-border-subtle">
        <div className="grid grid-cols-5 h-14">
          {mobileNav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} className={cn("flex flex-col items-center justify-center gap-1 text-xs", active ? "text-accent" : "text-fg-muted")}>
                <Icon size={20} />
                <span className="text-[10px]">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

const mobileNav = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/compose", label: "Create", icon: Clapperboard },
  { href: "/communities", label: "Groups", icon: Users },
  { href: "/me", label: "Profile", icon: Users2 },
];

function SearchBar() {
  return (
    <form action="/explore" method="get" className="relative">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-dim" />
      <input
        name="q"
        placeholder="Search games, creators, communities"
        className="w-full h-9 rounded-xl bg-bg-card hairline pl-9 pr-3 text-sm placeholder:text-fg-dim focus:outline-none focus:ring-2 focus:ring-accent/40"
      />
    </form>
  );
}


import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { OnboardingForm } from "./OnboardingForm";

export default async function OnboardingPage() {
  const me = await currentUser();
  if (!me) redirect("/login?callbackUrl=/onboarding");
  if (me.profile?.onboarded) redirect("/home");

  const [games, platforms, interests] = await Promise.all([
    prisma.game.findMany({ orderBy: { title: "asc" } }),
    prisma.platform.findMany(),
    prisma.interest.findMany(),
  ]);

  return (
    <div className="min-h-screen bg-hero-radial py-10 px-6 relative">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(124,92,255,0.14) 1px, transparent 0)", backgroundSize: "24px 24px", maskImage: "radial-gradient(ellipse 60% 50% at 50% 30%, black, transparent 80%)" }} />
      <div className="max-w-3xl mx-auto relative">
        <div className="flex items-center gap-2 mb-8">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-[#7C5CFF] via-[#ff4655] to-[#2BD4A6] shadow-glow" />
          <span className="font-display text-xl font-black tracking-tight">LOBBY</span>
        </div>
        <OnboardingForm games={games} platforms={platforms} interests={interests} />
      </div>
    </div>
  );
}

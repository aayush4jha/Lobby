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
    <div className="min-h-screen bg-hero-radial py-10 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-success shadow-glow" />
          <span className="font-display text-xl font-bold tracking-tight">Lobby</span>
        </div>
        <OnboardingForm games={games} platforms={platforms} interests={interests} />
      </div>
    </div>
  );
}

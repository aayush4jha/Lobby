import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";
import { LandingHero } from "./LandingHero";

export default async function LandingPage() {
  const me = await currentUser();
  if (me) redirect(me.profile?.onboarded ? "/home" : "/onboarding");
  return <LandingHero />;
}

import { redirect } from "next/navigation";
import { currentUser } from "@/lib/session";
import { AppShell } from "@/components/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  if (!me.profile?.onboarded) redirect("/onboarding");
  return <AppShell>{children}</AppShell>;
}

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/ui/Card";
import { Heart, MessageCircle, UserPlus, Bell } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const me = await requireUser();
  const notifs = await prisma.notification.findMany({
    where: { recipientId: me.id },
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { actor: { include: { profile: true } } },
  });

  // mark all read
  await prisma.notification.updateMany({
    where: { recipientId: me.id, read: false },
    data: { read: true },
  });

  return (
    <div className="pb-20 lg:pb-6 space-y-4">
      <h1 className="font-display text-2xl font-bold">Notifications</h1>
      {notifs.length === 0 ? (
        <div className="rounded-2xl bg-bg-card hairline shadow-card p-10 text-center">
          <Bell className="mx-auto text-fg-dim" size={32} />
          <div className="mt-3 text-fg-muted">No notifications yet. Keep playing.</div>
        </div>
      ) : (
        <div className="rounded-2xl bg-bg-card hairline shadow-card divide-y divide-border-subtle">
          {notifs.map(n => <Row key={n.id} n={n} />)}
        </div>
      )}
    </div>
  );
}

function Row({
  n,
}: {
  n: {
    id: string;
    type: string;
    entityId: string | null;
    createdAt: Date;
    read: boolean;
    actor: { username: string; profile: { displayName: string; avatarUrl: string | null } | null } | null;
  };
}) {
  const Icon = n.type === "like" ? Heart : n.type === "comment" ? MessageCircle : n.type === "follow" ? UserPlus : Bell;
  const actor = n.actor;
  const name = actor?.profile?.displayName ?? actor?.username ?? "Someone";

  let action = "did something";
  let href = "/home";
  if (n.type === "like") { action = "liked your post"; if (n.entityId) href = `/p/${n.entityId}`; }
  else if (n.type === "comment") { action = "commented on your post"; if (n.entityId) href = `/p/${n.entityId}`; }
  else if (n.type === "follow") { action = "followed you"; if (actor) href = `/u/${actor.username}`; }
  else if (n.type === "message") { action = "sent you a message"; href = "/messages"; }
  else if (n.type === "community_invite") { action = "invited you to a community"; }
  else if (n.type === "squad_request") { action = "joined your squad"; href = "/squad"; }

  return (
    <Link href={href} className="flex items-center gap-3 p-4 hover:bg-bg-hover">
      <div className="relative">
        {actor && <Avatar src={actor.profile?.avatarUrl ?? null} alt={name} size={36} />}
        {!actor && <div className="w-9 h-9 rounded-full bg-bg-hover" />}
        <div className="absolute -bottom-1 -right-1 bg-bg-card rounded-full p-1 hairline">
          <Icon size={10} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm"><span className="font-medium">{name}</span> <span className="text-fg-muted">{action}</span></div>
        <div className="text-xs text-fg-dim mt-0.5">{relTime(n.createdAt)}</div>
      </div>
      {!n.read && <span className="h-2 w-2 rounded-full bg-accent" />}
    </Link>
  );
}

function relTime(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return s + "s ago";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  if (s < 2592000) return Math.floor(s / 86400) + "d ago";
  return d.toLocaleDateString();
}

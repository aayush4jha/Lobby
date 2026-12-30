"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";

export function FollowButtonClient({ userId, initiallyFollowing = false }: { userId: string; initiallyFollowing?: boolean }) {
  const [following, setFollowing] = useState(initiallyFollowing);
  const [, start] = useTransition();
  const toggle = () => {
    const next = !following;
    setFollowing(next);
    start(async () => {
      await fetch(`/api/users/${userId}/follow`, { method: next ? "POST" : "DELETE" });
    });
  };
  return (
    <Button size="sm" variant={following ? "secondary" : "primary"} onClick={toggle}>
      {following ? "Following" : "Follow"}
    </Button>
  );
}

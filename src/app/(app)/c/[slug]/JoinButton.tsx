"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";

export function JoinButton({ slug, joined, isOwner }: { slug: string; joined: boolean; isOwner: boolean }) {
  const router = useRouter();
  const [state, setState] = useState(joined);
  const [, start] = useTransition();

  if (isOwner) return <Button variant="secondary" disabled>Owner</Button>;

  const toggle = () => {
    const next = !state;
    setState(next);
    start(async () => {
      await fetch(`/api/communities/${slug}/join`, { method: next ? "POST" : "DELETE" });
      router.refresh();
    });
  };
  return (
    <Button variant={state ? "secondary" : "primary"} onClick={toggle}>
      {state ? "Joined" : "Join"}
    </Button>
  );
}

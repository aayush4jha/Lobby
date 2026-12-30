"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Initial = {
  displayName: string;
  bio: string;
  location: string;
  avatarUrl: string;
  coverUrl: string;
  audience: "player" | "viewer" | "both";
  gameIds: string[];
  platformIds: string[];
};

export function SettingsForm({
  initial,
  games,
  platforms,
}: {
  initial: Initial;
  games: { id: string; title: string }[];
  platforms: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const toggle = (arr: string[], id: string) => arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id];

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const r = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    });
    setSaving(false);
    if (r.ok) {
      setMsg("Saved.");
      router.refresh();
    } else {
      const j = await r.json().catch(() => ({}));
      setMsg(j.error ?? "Could not save.");
    }
  };

  return (
    <form onSubmit={save} className="rounded-2xl bg-bg-card hairline shadow-card p-5 space-y-5">
      <div>
        <Label>Display name</Label>
        <Input value={f.displayName} onChange={e => setF({ ...f, displayName: e.target.value })} required />
      </div>
      <div>
        <Label>Bio</Label>
        <Textarea value={f.bio} onChange={e => setF({ ...f, bio: e.target.value })} rows={3} />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label>Location</Label>
          <Input value={f.location} onChange={e => setF({ ...f, location: e.target.value })} />
        </div>
        <div>
          <Label>Audience type</Label>
          <select
            value={f.audience}
            onChange={e => setF({ ...f, audience: e.target.value as Initial["audience"] })}
            className="w-full h-11 rounded-xl bg-bg-elevated hairline px-3"
          >
            <option value="player">Player</option>
            <option value="viewer">Viewer</option>
            <option value="both">Both</option>
          </select>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label>Avatar URL</Label>
          <Input value={f.avatarUrl} onChange={e => setF({ ...f, avatarUrl: e.target.value })} />
        </div>
        <div>
          <Label>Cover URL</Label>
          <Input value={f.coverUrl} onChange={e => setF({ ...f, coverUrl: e.target.value })} />
        </div>
      </div>

      <div>
        <Label>Games you play</Label>
        <div className="flex flex-wrap gap-2">
          {games.map(g => {
            const on = f.gameIds.includes(g.id);
            return (
              <button
                type="button"
                key={g.id}
                onClick={() => setF({ ...f, gameIds: toggle(f.gameIds, g.id) })}
                className={cn("rounded-full px-3 py-1 text-xs hairline", on ? "bg-accent text-white" : "bg-bg-elevated text-fg-muted hover:text-fg")}
              >{g.title}</button>
            );
          })}
        </div>
      </div>

      <div>
        <Label>Platforms</Label>
        <div className="flex flex-wrap gap-2">
          {platforms.map(p => {
            const on = f.platformIds.includes(p.id);
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => setF({ ...f, platformIds: toggle(f.platformIds, p.id) })}
                className={cn("rounded-full px-3 py-1 text-xs hairline", on ? "bg-accent text-white" : "bg-bg-elevated text-fg-muted hover:text-fg")}
              >{p.name}</button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <div className="text-xs text-fg-muted">{msg}</div>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
      </div>
    </form>
  );
}

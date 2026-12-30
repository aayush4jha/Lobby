"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function NewCommunityForm({ games }: { games: { id: string; title: string }[] }) {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [gameId, setGameId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const r = await fetch("/api/communities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name, description: description || null, gameId: gameId || null }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error ?? "Could not create community");
      }
      const j = await r.json();
      router.push(`/c/${j.slug}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl bg-bg-card hairline shadow-card p-6 space-y-4">
      <div>
        <Label>Name</Label>
        <Input placeholder="Valorant India" value={name} onChange={e => setName(e.target.value)} required minLength={2} />
      </div>
      <div>
        <Label>Slug</Label>
        <Input
          placeholder="valorant-india"
          value={slug}
          onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
          required minLength={3}
        />
        <div className="text-xs text-fg-dim mt-1">Your community URL: /c/{slug || "..."}</div>
      </div>
      <div>
        <Label>Description</Label>
        <Textarea placeholder="What is this community about?" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
      </div>
      <div>
        <Label>Game (optional)</Label>
        <select
          value={gameId}
          onChange={e => setGameId(e.target.value)}
          className="w-full h-11 rounded-xl bg-bg-card hairline px-4 focus:outline-none focus:ring-2 focus:ring-accent/60"
        >
          <option value="">No specific game</option>
          {games.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
        </select>
      </div>
      {error && <div className="text-sm text-danger bg-danger/10 rounded-lg p-3">{error}</div>}
      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? "Creating..." : "Create community"}
      </Button>
    </form>
  );
}

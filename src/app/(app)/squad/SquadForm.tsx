"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function SquadForm({ games }: { games: { id: string; title: string }[] }) {
  const router = useRouter();
  const [gameId, setGameId] = useState("");
  const [platform, setPlatform] = useState("");
  const [region, setRegion] = useState("");
  const [language, setLanguage] = useState("");
  const [rank, setRank] = useState("");
  const [teamSize, setTeamSize] = useState(2);
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/squad", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId: gameId || null, platform, region, language, rank, teamSize, note }),
    });
    setLoading(false);
    setOpen(false);
    setGameId(""); setPlatform(""); setRegion(""); setLanguage(""); setRank(""); setTeamSize(2); setNote("");
    router.refresh();
  };

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="lg">+ Post a squad request</Button>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-bg-card hairline shadow-card p-5 space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label>Game</Label>
          <select value={gameId} onChange={e => setGameId(e.target.value)} className="w-full h-11 rounded-xl bg-bg-elevated hairline px-3">
            <option value="">Any</option>
            {games.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
        </div>
        <div>
          <Label>Platform</Label>
          <Input value={platform} onChange={e => setPlatform(e.target.value)} placeholder="PC / PS5 / Xbox / Mobile" />
        </div>
        <div>
          <Label>Region</Label>
          <Input value={region} onChange={e => setRegion(e.target.value)} placeholder="EU / NA / SEA / IN" />
        </div>
        <div>
          <Label>Language</Label>
          <Input value={language} onChange={e => setLanguage(e.target.value)} placeholder="English / Hindi / ..." />
        </div>
        <div>
          <Label>Rank / skill</Label>
          <Input value={rank} onChange={e => setRank(e.target.value)} placeholder="Immortal 2, Diamond, Casual..." />
        </div>
        <div>
          <Label>Team size</Label>
          <Input type="number" min={2} max={10} value={teamSize} onChange={e => setTeamSize(Number(e.target.value))} />
        </div>
      </div>
      <div>
        <Label>Note</Label>
        <Textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Grinding to Immortal. Mic on. No rage." />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button>
        <Button type="submit" disabled={loading}>{loading ? "Posting..." : "Post"}</Button>
      </div>
    </form>
  );
}

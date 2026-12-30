"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Card";
import { Image as ImageIcon, Gamepad2 } from "lucide-react";

type Option = { id: string; label: string };

export function Composer({
  me,
  games,
  communities,
  defaultCommunityId,
}: {
  me: { name: string; image: string | null };
  games: Option[];
  communities: Option[];
  defaultCommunityId?: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [gameId, setGameId] = useState("");
  const [communityId, setCommunityId] = useState(defaultCommunityId ?? "");
  const [mediaUrl, setMediaUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    if (!body.trim()) {
      setError("Say something first.");
      return;
    }
    setSubmitting(true);
    try {
      const r = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body,
          gameId: gameId || null,
          communityId: communityId || null,
          mediaUrl: mediaUrl || null,
          mediaType: mediaUrl ? "image" : null,
        }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error ?? "Failed to post");
      }
      setBody("");
      setMediaUrl("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl bg-bg-card hairline shadow-card p-4">
      <div className="flex gap-3">
        <Avatar src={me.image} alt={me.name} size={40} />
        <div className="flex-1 min-w-0">
          <Textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="Share a clip, a take, a meme..."
            rows={3}
          />
          {mediaUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl} alt="" className="mt-2 rounded-xl max-h-72 object-cover" />
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated hairline text-sm cursor-pointer hover:bg-bg-hover">
              <ImageIcon size={14} />
              <span className="hidden sm:inline">Image URL</span>
              <input
                value={mediaUrl}
                onChange={e => setMediaUrl(e.target.value)}
                placeholder="https://..."
                className="w-40 bg-transparent text-xs focus:outline-none"
              />
            </label>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated hairline text-sm">
              <Gamepad2 size={14} />
              <select
                value={gameId}
                onChange={e => setGameId(e.target.value)}
                className="bg-transparent text-xs focus:outline-none"
              >
                <option value="">Tag a game</option>
                {games.map(g => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </select>
            </div>

            {communities.length > 0 && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated hairline text-sm">
                <select
                  value={communityId}
                  onChange={e => setCommunityId(e.target.value)}
                  className="bg-transparent text-xs focus:outline-none"
                >
                  <option value="">Post to your feed</option>
                  {communities.map(c => (
                    <option key={c.id} value={c.id}>c/{c.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="ml-auto flex items-center gap-3">
              {error && <span className="text-xs text-danger">{error}</span>}
              <Button onClick={submit} disabled={submitting || !body.trim()} size="sm">
                {submitting ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

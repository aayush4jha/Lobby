"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/Card";
import { Textarea, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type U = { id: string; username: string; displayName: string; avatarUrl: string | null };

export function NewMessageForm({ users, presetUsername }: { users: U[]; presetUsername: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(presetUsername);
  const [selected, setSelected] = useState<U | null>(users.find(u => u.username === presetUsername) ?? null);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const filtered = users
    .filter(u => !query || u.username.includes(query.toLowerCase()) || u.displayName.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 8);

  const send = async () => {
    if (!selected || !body.trim()) return;
    setSending(true);
    const r = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otherUserId: selected.id, firstMessage: body }),
    });
    setSending(false);
    if (!r.ok) return;
    const j = await r.json();
    router.push(`/messages/${j.conversationId}`);
    router.refresh();
  };

  return (
    <div className="rounded-2xl bg-bg-card hairline shadow-card p-4 space-y-4">
      <div>
        <Input placeholder="Search for a gamer..." value={query} onChange={e => { setQuery(e.target.value); setSelected(null); }} />
        {!selected && (
          <div className="mt-2 max-h-56 overflow-y-auto rounded-xl bg-bg-elevated hairline">
            {filtered.map(u => (
              <button
                key={u.id}
                onClick={() => { setSelected(u); setQuery(u.username); }}
                className="w-full flex items-center gap-3 p-2.5 hover:bg-bg-hover text-left"
              >
                <Avatar src={u.avatarUrl} alt={u.displayName} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{u.displayName}</div>
                  <div className="text-xs text-fg-dim">@{u.username}</div>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <div className="p-3 text-xs text-fg-dim">No matches.</div>}
          </div>
        )}
      </div>

      {selected && (
        <div className={cn("flex items-center gap-3 rounded-xl p-2.5 bg-bg-elevated")}>
          <Avatar src={selected.avatarUrl} alt={selected.displayName} size={32} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{selected.displayName}</div>
            <div className="text-xs text-fg-dim">@{selected.username}</div>
          </div>
          <button onClick={() => setSelected(null)} className="text-xs text-fg-muted hover:text-fg">Change</button>
        </div>
      )}

      <Textarea placeholder="Your message..." rows={4} value={body} onChange={e => setBody(e.target.value)} />
      <div className="flex justify-end">
        <Button onClick={send} disabled={!selected || !body.trim() || sending}>{sending ? "Sending..." : "Send"}</Button>
      </div>
    </div>
  );
}

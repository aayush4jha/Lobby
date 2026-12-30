"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Msg = { id: string; body: string; senderId: string; createdAt: string };

export function ChatView({ conversationId, meId, initial }: { conversationId: string; meId: string; initial: Msg[] }) {
  const [messages, setMessages] = useState(initial);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // simple polling — WebSocket upgrade is the obvious next step
  useEffect(() => {
    const t = setInterval(async () => {
      const after = messages[messages.length - 1]?.createdAt;
      const r = await fetch(`/api/conversations/${conversationId}/messages${after ? `?after=${encodeURIComponent(after)}` : ""}`);
      if (!r.ok) return;
      const j = await r.json();
      if (j.messages?.length) {
        setMessages(m => [...m, ...j.messages]);
      }
    }, 3500);
    return () => clearInterval(t);
  }, [conversationId, messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    const tempId = "tmp-" + Date.now();
    const optimistic: Msg = { id: tempId, body, senderId: meId, createdAt: new Date().toISOString() };
    setMessages(m => [...m, optimistic]);
    setSending(true);
    const text = body;
    setBody("");
    const r = await fetch(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    setSending(false);
    if (!r.ok) {
      setMessages(m => m.filter(x => x.id !== tempId));
    } else {
      const j = await r.json();
      setMessages(m => m.map(x => (x.id === tempId ? { ...x, id: j.id } : x)));
    }
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 && <div className="text-center text-sm text-fg-dim py-10">Say hi 👋</div>}
        {messages.map(m => {
          const mine = m.senderId === meId;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[75%] rounded-2xl px-3 py-2 text-sm", mine ? "bg-accent text-white rounded-br-md" : "bg-bg-elevated hairline rounded-bl-md")}>
                {m.body}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} className="p-3 border-t border-border-subtle flex gap-2">
        <input
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Message..."
          className="flex-1 h-10 rounded-xl bg-bg-elevated hairline px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
        <Button type="submit" disabled={!body.trim() || sending}>Send</Button>
      </form>
    </>
  );
}

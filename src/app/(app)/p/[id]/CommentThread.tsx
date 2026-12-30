"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type CommentAuthor = { username: string; displayName: string; avatarUrl: string | null };
type Reply = { id: string; body: string; createdAt: string; author: CommentAuthor };
type Comment = { id: string; body: string; createdAt: string; author: CommentAuthor; replies: Reply[] };

export function CommentThread({
  postId,
  initialComments,
  signedIn,
  meName,
  meAvatar,
}: {
  postId: string;
  initialComments: Comment[];
  signedIn: boolean;
  meName: string;
  meAvatar: string | null;
}) {
  const [comments, setComments] = useState(initialComments);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");

  const submit = async (parentId: string | null, text: string) => {
    if (!text.trim()) return;
    setSubmitting(true);
    const r = await fetch(`/api/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text, parentId }),
    });
    setSubmitting(false);
    if (!r.ok) return;
    const now = new Date().toISOString();
    const newC: Comment = {
      id: "tmp-" + now,
      body: text,
      createdAt: now,
      author: { username: "me", displayName: meName, avatarUrl: meAvatar },
      replies: [],
    };
    if (!parentId) {
      setComments(c => [...c, newC]);
      setBody("");
    } else {
      setComments(c => c.map(x => x.id === parentId ? { ...x, replies: [...x.replies, { id: newC.id, body: newC.body, createdAt: newC.createdAt, author: newC.author }] } : x));
      setReplyBody("");
      setReplyTo(null);
    }
  };

  return (
    <div className="rounded-2xl bg-bg-card hairline shadow-card p-4 space-y-4">
      <div className="text-sm font-semibold">Comments ({comments.reduce((n, c) => n + 1 + c.replies.length, 0)})</div>

      {signedIn ? (
        <div className="flex gap-3">
          <Avatar src={meAvatar} alt={meName} size={36} />
          <div className="flex-1 min-w-0">
            <Textarea placeholder="Add a comment..." rows={2} value={body} onChange={e => setBody(e.target.value)} />
            <div className="mt-2 flex justify-end">
              <Button size="sm" disabled={submitting || !body.trim()} onClick={() => submit(null, body)}>
                {submitting ? "Posting..." : "Comment"}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-sm text-fg-muted">
          <Link href="/login" className="text-accent hover:underline">Sign in</Link> to join the conversation.
        </div>
      )}

      <div className="space-y-4">
        {comments.map(c => (
          <div key={c.id} className="flex gap-3">
            <Link href={`/u/${c.author.username}`}><Avatar src={c.author.avatarUrl} alt={c.author.displayName} size={36} /></Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Link href={`/u/${c.author.username}`} className="text-sm font-medium hover:underline">{c.author.displayName}</Link>
                <span className="text-xs text-fg-dim">@{c.author.username}</span>
              </div>
              <div className="text-sm text-fg mt-0.5 whitespace-pre-wrap">{c.body}</div>
              {signedIn && (
                <button onClick={() => setReplyTo(replyTo === c.id ? null : c.id)} className="text-xs text-fg-muted hover:text-fg mt-1">
                  {replyTo === c.id ? "Cancel" : "Reply"}
                </button>
              )}
              {replyTo === c.id && (
                <div className="mt-2 flex gap-2">
                  <Textarea placeholder={`Reply to ${c.author.displayName}`} rows={2} value={replyBody} onChange={e => setReplyBody(e.target.value)} />
                  <Button size="sm" disabled={submitting || !replyBody.trim()} onClick={() => submit(c.id, replyBody)}>Post</Button>
                </div>
              )}
              {c.replies.length > 0 && (
                <div className="mt-3 space-y-3 pl-4 border-l border-border-subtle">
                  {c.replies.map(r => (
                    <div key={r.id} className="flex gap-2">
                      <Link href={`/u/${r.author.username}`}><Avatar src={r.author.avatarUrl} alt={r.author.displayName} size={28} /></Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Link href={`/u/${r.author.username}`} className="text-xs font-medium hover:underline">{r.author.displayName}</Link>
                          <span className="text-[10px] text-fg-dim">@{r.author.username}</span>
                        </div>
                        <div className="text-sm text-fg mt-0.5 whitespace-pre-wrap">{r.body}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {comments.length === 0 && <div className="text-sm text-fg-muted">Be the first to comment.</div>}
      </div>
    </div>
  );
}

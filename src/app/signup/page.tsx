"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username, displayName, password }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error ?? "Could not create account");
      }
      const s = await signIn("credentials", { email, password, redirect: false });
      if (s?.error) throw new Error("Signed up but could not sign in; try logging in.");
      router.push("/onboarding");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-hero-radial relative">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(124,92,255,0.14) 1px, transparent 0)", backgroundSize: "24px 24px", maskImage: "radial-gradient(ellipse 60% 50% at 50% 30%, black, transparent 80%)" }} />
      <div className="w-full max-w-md relative">
        <Link href="/" className="flex items-center gap-2 mb-8 justify-center">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-[#7C5CFF] via-[#ff4655] to-[#2BD4A6] shadow-glow" />
          <span className="font-display text-xl font-black tracking-tight">LOBBY</span>
        </Link>
        <div className="rounded-2xl bg-bg-card hairline shadow-card p-6">
          <h1 className="font-display text-2xl font-bold">Create your gamer profile</h1>
          <p className="text-sm text-fg-muted mt-1">Free forever for players, viewers, and creators.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <Label>Display name</Label>
              <Input placeholder="Nova Reyes" value={displayName} onChange={e => setDisplayName(e.target.value)} required />
            </div>
            <div>
              <Label>Username</Label>
              <Input placeholder="nova" value={username} onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} required minLength={3} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" placeholder="you@lobby.gg" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" placeholder="At least 8 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
            </div>

            {error && <div className="text-sm text-danger bg-danger/10 rounded-lg p-3">{error}</div>}

            <Button className="w-full" size="lg" disabled={loading}>
              {loading ? "Creating account..." : "Join Lobby"}
            </Button>

            <div className="text-xs text-fg-dim text-center pt-2">
              By joining you agree to Lobby's terms and privacy policy.
            </div>
          </form>
        </div>
        <div className="text-center mt-4 text-sm text-fg-muted">
          Already playing? <Link href="/login" className="text-accent hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

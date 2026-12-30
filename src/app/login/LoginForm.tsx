"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callback = params.get("callbackUrl") ?? "/home";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const s = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (s?.error) {
      setError("Incorrect email or password.");
      return;
    }
    router.push(callback);
    router.refresh();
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
          <h1 className="font-display text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-fg-muted mt-1">Sign in to your gaming identity.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@lobby.gg" />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            {error && <div className="text-sm text-danger bg-danger/10 rounded-lg p-3">{error}</div>}
            <Button className="w-full" size="lg" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
          </form>

          <div className="mt-6 text-xs text-fg-dim">
            Demo accounts seeded: <code className="text-fg-muted">nova@lobby.dev</code>, <code className="text-fg-muted">kaito@lobby.dev</code> — password <code className="text-fg-muted">password123</code>
          </div>
        </div>
        <div className="text-center mt-4 text-sm text-fg-muted">
          New here? <Link href="/signup" className="text-accent hover:underline">Create an account</Link>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";

export default function Terms() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 space-y-4 text-fg-muted">
      <Link href="/" className="text-sm hover:text-fg">← Home</Link>
      <h1 className="font-display text-4xl font-bold text-fg">Terms</h1>
      <p>Draft terms. Replace this with the production document before public launch.</p>
      <p>By using Lobby you agree to behave in a way that does not harm, harass, dox, impersonate or target
        other users. Be nice. We moderate and reserve the right to remove content and accounts that break this.</p>
      <p>Lobby is free for users. We may serve ads and sponsored content; those will always be clearly labelled.</p>
    </div>
  );
}

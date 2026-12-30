import Link from "next/link";

export default function Privacy() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 space-y-4 text-fg-muted">
      <Link href="/" className="text-sm hover:text-fg">← Home</Link>
      <h1 className="font-display text-4xl font-bold text-fg">Privacy</h1>
      <p>Draft privacy notice. Replace this with the production document before public launch.</p>
      <p>We store the data you give us (email, profile, games, platforms, interests, posts, follows, communities,
        messages) and use it to run the service and personalise your feed. We don&rsquo;t sell your data.</p>
      <p>You can export or delete your account from Settings. Minors under the age required by your country may not use Lobby.</p>
    </div>
  );
}

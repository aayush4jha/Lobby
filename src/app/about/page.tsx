import Link from "next/link";

export default function About() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 prose prose-invert">
      <Link href="/" className="text-sm text-fg-muted hover:text-fg">← Home</Link>
      <h1 className="font-display text-4xl font-bold mt-6">About Lobby</h1>
      <p className="text-fg-muted mt-4">
        Lobby is a social network built for gaming culture — the players, viewers, creators, lore-nerds,
        meme-makers, speedrunners and the ones who just like being close to it all.
      </p>
      <p className="text-fg-muted mt-4">
        Free for users, forever. Revenue comes from ads, sponsorships and brand partnerships, never from
        paywalling your friends, your feed, or your messages.
      </p>
      <p className="text-fg-muted mt-4">Building in the open from Bangalore.</p>
    </div>
  );
}

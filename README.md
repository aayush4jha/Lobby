# Lobby

**A global social network for gaming culture.** Follow creators, join communities, share clips, find your squad.

Players, viewers, meme-makers, lore nerds, streamers, esports heads — one home.

- **Free for users, forever.** Revenue comes from ads, sponsorships, and brand partnerships — never from mandatory subscriptions or paywalled features.
- Dark-first, premium, mobile-ready.
- Modular monolith; services extracted only when scale demands it.

---

## Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS |
| Auth | NextAuth (credentials for dev; Google/Apple wired for prod) |
| DB | Prisma — SQLite for dev (zero-config), Postgres-ready for prod |
| Media | Image/video URLs now; Cloudflare R2 + Stream/Mux integration points stubbed |
| Analytics | PostHog (env keys in `.env.example`) |

### Why SQLite in dev
Zero-dependency onboarding. Change `provider` in `prisma/schema.prisma` to `postgresql` and set `DATABASE_URL` to a Postgres URL to ship. The schema uses no Postgres-only types.

---

## Run locally

```bash
npm install
cp .env.example .env            # Prisma reads .env
cp .env.example .env.local      # Next.js reads .env.local
echo 'NEXTAUTH_SECRET="dev-'$(openssl rand -hex 16)'"' >> .env.local

npx prisma db push
npm run db:seed
npm run dev
```

Then open http://localhost:3000.

### Demo accounts (seeded)

| Email | Password |
|---|---|
| `nova@lobby.dev` | `password123` |
| `kaito@lobby.dev` | `password123` |
| `zed@lobby.dev` | `password123` |
| `mira@lobby.dev` | `password123` |

---

## The end-to-end journey (working today)

1. Visit `/` → **Sign up**.
2. **Onboarding**: audience type → favourite games → platforms → interests.
3. Land on `/home` with a personalised feed ranked by follows + games + community memberships + recency + engagement.
4. **Discover a community** in the right rail or at `/communities` → `/c/valorant-india`.
5. **Join** the community.
6. **Create a post** via the composer — tag a game, tag the community.
7. **Follow another gamer** from the Suggested panel.
8. **Interact**: like, bookmark, comment on their posts.

Everything above is real persistence. No fake buttons.

---

## Modules

| Module | Status |
|---|---|
| Identity & profiles (with editable Settings) | shipped |
| Follow graph | shipped |
| Posts, likes, bookmarks, comments (threaded) | shipped |
| Communities (create, join, leave, post into) | shipped |
| Personalised home feed | shipped (v0 ranker; vectors/ML later) |
| Explore & search (users, communities, games, posts) | shipped |
| Game pages | shipped |
| Game Moments (media grid) | shipped |
| Notifications (+ unread badge, polling) | shipped |
| Messaging (1:1 with polling; WebSocket upgrade next) | shipped |
| Squad Finder (list + create requests) | shipped |
| Admin panel (role-gated) | shipped |
| Reports endpoint | shipped |
| Blocks model | shipped (UI pending) |
| Media pipeline (R2 + Stream/Mux) | integration points stubbed |

---

## Database

The schema is relational and designed for scale: proper FKs, unique constraints on all join tables, indexes on `followingId`, `communityId`, `(conversationId, createdAt)`, `(recipientId, createdAt)`, and `(createdAt)` on posts.

Open `prisma/schema.prisma` for the full shape.

```bash
npm run db:studio  # Prisma Studio
```

---

## Feed ranking (v0)

In `src/lib/feed.ts`:

```
score = recency_decay
      + 1.5 * followed(author)
      + 1.2 * followed(game)
      + 1.0 * joined(community)
      + 0.3 * log(1 + likes)
      + 0.2 * log(1 + comments)
```

Transparent, debuggable, tunable. Swap in embeddings + a background scoring job when the graph is big enough to matter — the response shape stays stable.

---

## Monetisation

The model is **free for users**. The architecture already carries an `Advertisement` table and a reserved slot in the feed layout so native ads and sponsored campaigns slot in later without disrupting the feed contract. We do not ship intrusive ads at launch.

---

## Roadmap (next stages)

1. Explore: trending games, viral clips, hashtag search.
2. Full profile pages (`/u/[username]`) with followers, games, posts.
3. Community moderation tools.
4. Real messaging (WebSockets).
5. Media pipeline: direct-to-R2 uploads, server-side thumbnailing, Stream/Mux hand-off.
6. Admin panel.
7. Mobile (React Native Expo) sharing the API contract.

---

Built as a modular monolith. No premature microservices.

# Vibe — Rate My Day

A minimal social app to share your daily vibe: mood, highlight, song, and rating. Built as my first SvelteKit project after years of Next.js.

🔗 **Live Demo**: https://rate-my-day.vercel.app

![Vibe Screenshot](./static/og_desktop.png)

## Features

- **Google OAuth** — login with Google, no email/password friction
- **Public feed** — anyone can browse, no login required
- **Post your vibe** — mood, daily highlight, song, rating 1–5
- **Realtime sync** — new posts appear instantly across tabs/devices
- **CRUD** — edit & delete your own posts
- **Filter** — by mood and minimum rating
- **PWA-ready** — installable, custom favicon & iOS home screen icon

## Tech Stack

| Layer     | Tech                                |
| --------- | ----------------------------------- |
| Framework | SvelteKit 3 + Svelte 5 (runes)      |
| Styling   | Tailwind CSS                        |
| Backend   | Supabase (Postgres, Auth, Realtime) |
| Auth      | Google OAuth via Supabase           |
| Deploy    | Vercel                              |

## Why SvelteKit?

Coming from Next.js, I wanted to feel the difference firsthand. Key takeaways:

- **Less boilerplate** — `+page.server.js` with `load` + `actions` replaces API routes for most cases
- **Fine-grained reactivity** — `$state`, `$derived`, `$effect` feel closer to plain JS than React hooks
- **Smaller bundles** — no virtual DOM, compiled output is lean
- **Realtime is trivial** — Supabase channel subscription in `onMount` just works

## Project Structure

src/
├── hooks.server.js # Supabase session per request
├── lib/
│ ├── supabaseClient.js # browser client
│ └── supabaseServer.js # server client
└── routes/
├── +layout.server.js # pass user to all pages
├── +layout.svelte # navbar + slot
├── +page.server.js # feed load + create/update/delete actions
├── +page.svelte # feed + form + filter + realtime
├── auth/callback/+server.js # OAuth callback
├── login/ # Google login
├── logout/ # sign out
└── me/ # user's own posts

## Database Schema

```sql
create table vibe_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  mood text not null,
  highlight text not null,
  song text,
  rating int check (rating between 1 and 5),
  created_at timestamptz default now()
);
```

## Run Locally

```bash
git clone https://github.com/dyalamuhammad/rate-my-day.git
```

```bash
cd rate-my-day
```

```bash
npm install
```

PUBLIC_SUPABASE_URL=your_supabase_url
PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_key

npm run dev

## Setup Notes

- Enable Google provider in Supabase → Authentication → Providers
- Add /auth/callback to Supabase Redirect URLs
- Add Supabase callback URL to Google Cloud OAuth Authorized redirect URIs
- Run the SQL above in Supabase SQL Editor

Built with ☕ and curiosity about life beyond React.

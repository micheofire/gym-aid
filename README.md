# Gym Aid — Workout Tracker

A full-stack workout tracker built with Next.js 14, Supabase, and Tailwind CSS.

## Features

- **Dashboard** — weekly summary, streak counter, body weight logger
- **Plan editor** — drag-to-reorder training days and exercises, full CRUD
- **Session logger** — log sets/reps with personal best detection
- **History** — filterable session list with volume breakdowns
- **Stats** — volume, body weight, and session frequency charts (Recharts)
- **Personal Bests** — per-exercise PB tracking with "New PB" badges

## Tech Stack

- **Next.js 14** (App Router, Server Components, Server Actions)
- **Supabase** (PostgreSQL + Auth + Row Level Security)
- **Tailwind CSS** — dark-mode-first, mobile-first
- **Recharts** — stats charts
- **@hello-pangea/dnd** — drag-to-reorder

---

## Setup

### 1. Clone and install

```bash
git clone <repo>
cd gym-aid
npm install
```

### 2. Create a Supabase project

Go to [supabase.com](https://supabase.com) and create a new project.

### 3. Run the SQL schema

In the Supabase SQL editor, run:

```sql
create table sessions (
  id bigint primary key generated always as identity,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  date text not null,
  day text not null,
  note text,
  exercises jsonb not null
);

create table body_weight (
  id bigint primary key generated always as identity,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  date text not null,
  weight numeric not null,
  unique(user_id, date)
);

create table workout_days (
  id bigint primary key generated always as identity,
  user_id uuid references auth.users(id) on delete cascade,
  day text not null,
  label text not null,
  focus text not null,
  color text not null,
  sort_order int not null default 0,
  unique(user_id, day)
);

create table workout_exercises (
  id bigint primary key generated always as identity,
  user_id uuid references auth.users(id) on delete cascade,
  day_id bigint references workout_days(id) on delete cascade,
  name text not null,
  sort_order int not null default 0
);

-- Enable RLS
alter table sessions enable row level security;
alter table body_weight enable row level security;
alter table workout_days enable row level security;
alter table workout_exercises enable row level security;

-- Policies
create policy "Users manage own sessions" on sessions
  for all using (auth.uid() = user_id);

create policy "Users manage own body weight" on body_weight
  for all using (auth.uid() = user_id);

create policy "Users manage own workout days" on workout_days
  for all using (auth.uid() = user_id);

create policy "Users manage own workout exercises" on workout_exercises
  for all using (auth.uid() = user_id);
```

### 4. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase project credentials:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

Both values are in your Supabase project under **Settings → API**.

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up, and the default 4-day workout plan will be seeded automatically on first login.

---

## Deploy to Vercel

```bash
vercel --prod
```

Set the two environment variables in the Vercel project settings.

# PrepSquad

A private web app for a small group of friends to track SWE internship recruiting prep together.

## Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Backend**: Supabase (Auth, PostgreSQL, Row Level Security)
- **Deployment**: Vercel

## Features

- **Team Dashboard** — weekly leaderboard, streaks, and activity feed
- **Applications** — Kanban board + table view with drag-and-drop status updates
- **LeetCode Log** — GitHub-style heatmap, topic progress, filterable entry list
- **Prep Sessions** — log mock interviews, system design, behavioral, etc.
- **Weekly Goals** — set targets and track 12-week history
- **People Pages** — view anyone's full stats and history
- **Admin Panel** — create accounts, reset passwords, manage members

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and note:
- Project URL
- Anon public key
- Service role secret key

### 2. Run the database migration

In the Supabase SQL editor, run the contents of:

```
supabase/migrations/001_initial_schema.sql
```

This creates all tables, RLS policies, and triggers.

### 3. Configure environment variables

Copy the env template:

```bash
cp .env.local.example .env.local
```

Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> `SUPABASE_SERVICE_ROLE_KEY` is **never** exposed to the client — it is only used in server-side API routes.

### 4. Create the first admin account

You cannot sign up through the UI — accounts are created by an admin.

For the **first** admin, use the Supabase Auth dashboard:
1. Go to Authentication → Users → Invite user
2. Set email and a temporary password
3. In the SQL editor, promote to admin:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE id = '<your-user-uuid>';
   ```

### 5. Install dependencies and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in.

### 6. Add team members

Log in as admin, go to `/admin`, and use "Add member" to create accounts for your friends.

## Development seed data

See `supabase/seed.sql` for 5 sample users with applications, LeetCode entries, prep sessions, and goals.

The seed uses hardcoded UUIDs — either:
- Create auth users with those UUIDs via the Supabase CLI, or
- Replace the UUIDs with real ones from your `auth.users` table

## Project structure

```
app/
  (app)/              # Authenticated route group
    page.tsx           # Team dashboard
    applications/      # Applications board + table
    leetcode/          # LC log + heatmap
    prep/              # Prep sessions
    goals/             # Weekly goals
    people/[id]/       # Individual profile pages
    admin/             # Admin panel (admin-only)
    settings/          # Profile & password settings
  login/               # Public login page
  api/admin/           # Admin API routes (server-side only)
components/
  common/              # Shared UI (avatar, status pill, empty state)
  applications/        # Kanban board, application form
  leetcode/            # Heatmap, LC table, LC form
  nav/                 # Top navigation
lib/
  actions/             # Server actions (mutations)
  supabase/            # Supabase client factories
  utils/               # Date helpers, avatar utilities
supabase/
  migrations/          # SQL migration files
  seed.sql             # Dev seed data
types/
  database.ts          # TypeScript types matching Supabase schema
```

## Deployment

Deploy to Vercel:

1. Connect your GitHub repo in Vercel
2. Add the three environment variables in Vercel project settings
3. Deploy — Vercel handles Next.js App Router automatically

No additional API server needed — all data fetching uses server components and server actions.

-- PrepSquad initial schema

-- profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'member' check (role in ('member', 'admin')),
  avatar_color text not null default '#FF385C',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- applications table
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  company text not null,
  role text not null,
  status text not null default 'wishlist' check (status in ('wishlist','applied','oa','phone','onsite','offer','rejected','withdrawn')),
  applied_date date,
  deadline date,
  link text,
  location text,
  referral boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- leetcode_entries table
create table if not exists public.leetcode_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  problem_name text not null,
  problem_url text,
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  topics text[] not null default '{}',
  solved_date date not null default current_date,
  time_minutes integer,
  outcome text not null check (outcome in ('solved_clean','solved_with_hints','failed','revisit')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- prep_sessions table
create table if not exists public.prep_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('mock_interview','behavioral','system_design','resume','networking','other')),
  title text not null,
  duration_minutes integer,
  session_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- weekly_goals table
create table if not exists public.weekly_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  target_problems integer not null default 0,
  target_applications integer not null default 0,
  target_prep_sessions integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, week_start)
);

-- updated_at trigger function
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- apply updated_at triggers
create trigger set_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger set_applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

create trigger set_leetcode_entries_updated_at before update on public.leetcode_entries
  for each row execute function public.set_updated_at();

create trigger set_prep_sessions_updated_at before update on public.prep_sessions
  for each row execute function public.set_updated_at();

create trigger set_weekly_goals_updated_at before update on public.weekly_goals
  for each row execute function public.set_updated_at();

-- prevent users from changing their own role via trigger
create or replace function public.prevent_role_change()
returns trigger as $$
begin
  if old.role <> new.role and auth.uid() = old.id then
    raise exception 'Users cannot change their own role';
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger prevent_self_role_change before update on public.profiles
  for each row execute function public.prevent_role_change();

-- auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, avatar_color)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_color', '#FF385C')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- enable RLS
alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.leetcode_entries enable row level security;
alter table public.prep_sessions enable row level security;
alter table public.weekly_goals enable row level security;

-- profiles RLS
create policy "Anyone authenticated can read profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own display_name and avatar_color"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- applications RLS
create policy "Anyone authenticated can read applications"
  on public.applications for select
  to authenticated
  using (true);

create policy "Users can insert own applications"
  on public.applications for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own applications"
  on public.applications for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own applications"
  on public.applications for delete
  to authenticated
  using (auth.uid() = user_id);

-- leetcode_entries RLS
create policy "Anyone authenticated can read leetcode_entries"
  on public.leetcode_entries for select
  to authenticated
  using (true);

create policy "Users can insert own leetcode_entries"
  on public.leetcode_entries for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own leetcode_entries"
  on public.leetcode_entries for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own leetcode_entries"
  on public.leetcode_entries for delete
  to authenticated
  using (auth.uid() = user_id);

-- prep_sessions RLS
create policy "Anyone authenticated can read prep_sessions"
  on public.prep_sessions for select
  to authenticated
  using (true);

create policy "Users can insert own prep_sessions"
  on public.prep_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own prep_sessions"
  on public.prep_sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own prep_sessions"
  on public.prep_sessions for delete
  to authenticated
  using (auth.uid() = user_id);

-- weekly_goals RLS
create policy "Anyone authenticated can read weekly_goals"
  on public.weekly_goals for select
  to authenticated
  using (true);

create policy "Users can insert own weekly_goals"
  on public.weekly_goals for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own weekly_goals"
  on public.weekly_goals for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own weekly_goals"
  on public.weekly_goals for delete
  to authenticated
  using (auth.uid() = user_id);

-- Cadence V3 Supabase Schema
-- Paste this into the Supabase SQL Editor and run once.

create table if not exists public.user_profile (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  total_xp integer not null default 0,
  weekly_xp integer not null default 0,
  weekly_reset_at text not null,
  coins integer not null default 0,
  streak_count integer not null default 0,
  weekly_freezes_left integer not null default 2,
  last_active_date text not null default '',
  bad_day_mode boolean not null default false,
  active_theme text not null default 'default',
  xp_boost_until timestamptz,
  mute_rivals_until timestamptz,
  custom_reward_title text not null default 'Slow Coffee + Pastry',
  custom_reward_price integer not null default 90,
  vouchers_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_logs (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date text not null,
  top_tasks_json jsonb not null default '[]'::jsonb,
  habits_json jsonb not null default '[]'::jsonb,
  habit_progress_json jsonb not null default '{}'::jsonb,
  paper_prompt_id integer not null default 0,
  paper_prompt_done boolean not null default false,
  freeze_used boolean not null default false,
  bad_day_items_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, log_date)
);

create table if not exists public.habits (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default 'sparkles',
  color text not null default '#D64472',
  frequency_type text not null default 'days_of_week',
  days_of_week_json jsonb not null default '[0,1,2,3,4,5,6]'::jsonb,
  interval_days integer not null default 1,
  weekly_target integer not null default 3,
  goal_type text not null default 'check',
  target_value integer not null default 1,
  unit text not null default '',
  duration_type text not null default 'forever',
  end_date text,
  start_date text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  color text not null default '#E0628A',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kanban_tasks (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_key text not null,
  title text not null,
  status text not null check (status in ('todo', 'doing', 'done')),
  rewarded_done boolean not null default false,
  sort_order bigint not null default 0,
  description text not null default '',
  priority text not null default 'medium',
  due_date text,
  labels_json jsonb not null default '[]'::jsonb,
  subtasks_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.arena_state (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  week_key text not null,
  bots_json jsonb not null default '[]'::jsonb,
  trash_talk_log_json jsonb not null default '[]'::jsonb,
  unlocked_achievements_json jsonb not null default '[]'::jsonb,
  purchased_themes_json jsonb not null default '["default"]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, week_key)
);

-- Upgrade statements for existing installations
alter table public.user_profile add column if not exists display_name text not null default '';
alter table public.user_profile add column if not exists vouchers_json jsonb not null default '[]'::jsonb;
alter table public.daily_logs add column if not exists habit_progress_json jsonb not null default '{}'::jsonb;
alter table public.kanban_tasks drop constraint if exists kanban_tasks_project_key_check;
alter table public.kanban_tasks add column if not exists description text not null default '';
alter table public.kanban_tasks add column if not exists priority text not null default 'medium';
alter table public.kanban_tasks add column if not exists due_date text;
alter table public.kanban_tasks add column if not exists labels_json jsonb not null default '[]'::jsonb;
alter table public.kanban_tasks add column if not exists subtasks_json jsonb not null default '[]'::jsonb;

-- Enable Row Level Security (user isolation)
alter table public.user_profile enable row level security;
alter table public.daily_logs enable row level security;
alter table public.habits enable row level security;
alter table public.projects enable row level security;
alter table public.kanban_tasks enable row level security;
alter table public.arena_state enable row level security;

drop policy if exists "user_profile_owner" on public.user_profile;
create policy "user_profile_owner" on public.user_profile
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "daily_logs_owner" on public.daily_logs;
create policy "daily_logs_owner" on public.daily_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "habits_owner" on public.habits;
create policy "habits_owner" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "projects_owner" on public.projects;
create policy "projects_owner" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "kanban_tasks_owner" on public.kanban_tasks;
create policy "kanban_tasks_owner" on public.kanban_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "arena_state_owner" on public.arena_state;
create policy "arena_state_owner" on public.arena_state
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Grant PostgREST table privileges to authenticated users (required alongside RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.user_profile,
  public.daily_logs,
  public.habits,
  public.projects,
  public.kanban_tasks,
  public.arena_state
to authenticated;

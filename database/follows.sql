-- ============================================================
-- FOLLOW SYSTEM MIGRATION
-- Jalankan ini di SQL Editor Supabase setelah schema.sql
-- ============================================================

create table follows (
  id uuid primary key default uuid_generate_v4(),
  follower_id uuid not null references profiles(id) on delete cascade,
  following_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(follower_id, following_id),
  check (follower_id != following_id)
);

create index idx_follows_follower on follows(follower_id);
create index idx_follows_following on follows(following_id);

alter table follows enable row level security;

create policy "follows_select_all" on follows for select using (true);
create policy "follows_insert_own" on follows for insert with check (auth.uid() = follower_id);
create policy "follows_delete_own" on follows for delete using (auth.uid() = follower_id);

-- helper counts, dipanggil dari halaman profil
create or replace function get_follow_counts(profile_id uuid)
returns table(followers_count bigint, following_count bigint) language sql stable as $$
  select
    (select count(*) from follows where following_id = profile_id) as followers_count,
    (select count(*) from follows where follower_id = profile_id) as following_count;
$$;

-- comment count per user, dipakai di halaman profil
create or replace function get_comment_count(profile_id uuid)
returns bigint language sql stable as $$
  select count(*) from comments where user_id = profile_id and is_deleted = false;
$$;

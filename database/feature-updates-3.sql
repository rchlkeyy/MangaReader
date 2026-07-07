-- ============================================================
-- FEATURE UPDATE MIGRATION 3
-- ============================================================

-- 1. Like/reaksi per chapter
create table chapter_likes (
  id uuid primary key default uuid_generate_v4(),
  chapter_id uuid not null references chapters(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(chapter_id, user_id)
);

alter table chapters add column if not exists like_count int not null default 0;

alter table chapter_likes enable row level security;
create policy "chapter_likes_select_all" on chapter_likes for select using (true);
create policy "chapter_likes_insert_own" on chapter_likes for insert with check (auth.uid() = user_id);
create policy "chapter_likes_delete_own" on chapter_likes for delete using (auth.uid() = user_id);

create or replace function sync_chapter_like_count()
returns trigger language plpgsql as $$
declare c_id uuid;
begin
  c_id := coalesce(new.chapter_id, old.chapter_id);
  update chapters set like_count = (select count(*) from chapter_likes where chapter_id = c_id) where id = c_id;
  return null;
end;
$$;

create trigger trg_chapter_likes_sync
  after insert or delete on chapter_likes
  for each row execute function sync_chapter_like_count();

-- 2. Banner khusus mobile (biar gak kepotong)
alter table manga add column if not exists banner_mobile_url text;

-- 3. Helper: cek chapter mana saja yang sudah dibaca user (untuk hilangkan badge NEW)
create or replace function get_read_chapter_ids(p_user_id uuid, p_chapter_ids uuid[])
returns setof uuid language sql stable as $$
  select distinct chapter_id from views
  where user_id = p_user_id and chapter_id = any(p_chapter_ids)
  union
  select distinct chapter_id from history
  where user_id = p_user_id and chapter_id = any(p_chapter_ids);
$$;

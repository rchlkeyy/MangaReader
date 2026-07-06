-- ============================================================
-- FEATURE UPDATE MIGRATION
-- Jalankan di SQL Editor Supabase, urut dari atas ke bawah
-- ============================================================

-- 1. BOOKMARK PER CHAPTER (bukan per manga lagi)
drop table if exists bookmarks cascade;

create table bookmarks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  chapter_id uuid not null references chapters(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, chapter_id)
);

create index idx_bookmarks_user on bookmarks(user_id);

alter table bookmarks enable row level security;
create policy "bookmarks_select_own" on bookmarks for select using (auth.uid() = user_id);
create policy "bookmarks_insert_own" on bookmarks for insert with check (auth.uid() = user_id);
create policy "bookmarks_delete_own" on bookmarks for delete using (auth.uid() = user_id);

-- 2. CUSTOM LOADING ICON (admin upload)
alter table manga add column if not exists loading_icon_url text;

-- 3. CUSTOM LINKS (spotify, sosmed, trailer, dll — pengganti rating besar di homepage)
create table manga_links (
  id uuid primary key default uuid_generate_v4(),
  manga_id uuid not null references manga(id) on delete cascade,
  label text not null,
  url text not null,
  icon text not null default 'link',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index idx_manga_links_manga on manga_links(manga_id);

alter table manga_links enable row level security;
create policy "manga_links_select_all" on manga_links for select using (true);
create policy "manga_links_admin_write" on manga_links for insert with check (is_admin(auth.uid()));
create policy "manga_links_admin_update" on manga_links for update using (is_admin(auth.uid()));
create policy "manga_links_admin_delete" on manga_links for delete using (is_admin(auth.uid()));

-- 4. bucket untuk icon loading custom
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('icons', 'icons', true, 2097152, array['image/webp','image/png','image/jpeg','image/svg+xml'])
on conflict (id) do nothing;

create policy "public_read_icons" on storage.objects for select using (bucket_id = 'icons');
create policy "admin_write_icons" on storage.objects for insert with check (bucket_id = 'icons' and is_admin(auth.uid()));
create policy "admin_update_icons" on storage.objects for update using (bucket_id = 'icons' and is_admin(auth.uid()));
create policy "admin_delete_icons" on storage.objects for delete using (bucket_id = 'icons' and is_admin(auth.uid()));

-- 5. function ambil komentar milik user tertentu (untuk halaman profil)
create or replace function get_user_comments(profile_id uuid, page_limit int default 30)
returns table(
  id uuid, content text, created_at timestamptz, chapter_id uuid, chapter_number numeric, is_deleted boolean
) language sql stable as $$
  select c.id, c.content, c.created_at, c.chapter_id, ch.chapter_number, c.is_deleted
  from comments c
  left join chapters ch on ch.id = c.chapter_id
  where c.user_id = profile_id and c.is_deleted = false
  order by c.created_at desc
  limit page_limit;
$$;

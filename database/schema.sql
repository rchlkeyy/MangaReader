-- ============================================================
-- MANGA READER PLATFORM - COMPLETE DATABASE SCHEMA
-- ============================================================

create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user','admin')),
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_role on profiles(role);

-- ============================================================
-- MANGA (single row table, but built relationally for flexibility)
-- ============================================================
create table manga (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  alternative_title text,
  author text,
  artist text,
  status text not null default 'ongoing' check (status in ('ongoing','completed','hiatus','dropped')),
  genres text[] not null default '{}',
  description text,
  cover_image_url text,
  banner_image_url text,
  release_date date,
  average_rating numeric(3,2) not null default 0,
  total_ratings int not null default 0,
  total_chapters int not null default 0,
  total_views bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- CHAPTERS
-- ============================================================
create table chapters (
  id uuid primary key default uuid_generate_v4(),
  manga_id uuid not null references manga(id) on delete cascade,
  chapter_number numeric(6,1) not null,
  title text,
  is_published boolean not null default false,
  views bigint not null default 0,
  created_by uuid references profiles(id),
  released_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(manga_id, chapter_number)
);

create index idx_chapters_manga on chapters(manga_id);
create index idx_chapters_published on chapters(is_published);
create index idx_chapters_released on chapters(released_at desc);

-- ============================================================
-- PAGES
-- ============================================================
create table pages (
  id uuid primary key default uuid_generate_v4(),
  chapter_id uuid not null references chapters(id) on delete cascade,
  page_number int not null,
  image_url text not null,
  width int,
  height int,
  created_at timestamptz not null default now(),
  unique(chapter_id, page_number)
);

create index idx_pages_chapter on pages(chapter_id);

-- ============================================================
-- RATINGS
-- ============================================================
create table ratings (
  id uuid primary key default uuid_generate_v4(),
  manga_id uuid not null references manga(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  score int not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(manga_id, user_id)
);

create index idx_ratings_manga on ratings(manga_id);

-- ============================================================
-- COMMENTS
-- ============================================================
create table comments (
  id uuid primary key default uuid_generate_v4(),
  chapter_id uuid references chapters(id) on delete cascade,
  manga_id uuid references manga(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  parent_id uuid references comments(id) on delete cascade,
  content text not null,
  mentioned_user_ids uuid[] default '{}',
  like_count int not null default 0,
  is_edited boolean not null default false,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_comments_chapter on comments(chapter_id);
create index idx_comments_manga on comments(manga_id);
create index idx_comments_parent on comments(parent_id);
create index idx_comments_user on comments(user_id);

-- ============================================================
-- COMMENT LIKES
-- ============================================================
create table comment_likes (
  id uuid primary key default uuid_generate_v4(),
  comment_id uuid not null references comments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(comment_id, user_id)
);

-- ============================================================
-- REPORTS (comment reports)
-- ============================================================
create table reports (
  id uuid primary key default uuid_generate_v4(),
  comment_id uuid not null references comments(id) on delete cascade,
  reported_by uuid not null references profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','reviewed','dismissed')),
  created_at timestamptz not null default now()
);

create index idx_reports_status on reports(status);

-- ============================================================
-- BOOKMARKS
-- ============================================================
create table bookmarks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  manga_id uuid not null references manga(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, manga_id)
);

-- ============================================================
-- READING HISTORY (also used for "Continue Reading")
-- ============================================================
create table history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  manga_id uuid not null references manga(id) on delete cascade,
  chapter_id uuid not null references chapters(id) on delete cascade,
  scroll_position numeric(6,3) not null default 0,
  last_read_at timestamptz not null default now(),
  unique(user_id, manga_id)
);

create index idx_history_user on history(user_id, last_read_at desc);

-- ============================================================
-- VIEWS LOG (raw view events, aggregated into chapters.views / manga.total_views)
-- ============================================================
create table views (
  id uuid primary key default uuid_generate_v4(),
  chapter_id uuid not null references chapters(id) on delete cascade,
  manga_id uuid not null references manga(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index idx_views_chapter on views(chapter_id);
create index idx_views_created on views(created_at desc);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in ('reply','mention','like','new_chapter','system')),
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_notifications_user on notifications(user_id, is_read, created_at desc);

-- ============================================================
-- ADMIN LOGS
-- ============================================================
create table admin_logs (
  id uuid primary key default uuid_generate_v4(),
  admin_id uuid not null references profiles(id) on delete cascade,
  action text not null,
  target_table text,
  target_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index idx_admin_logs_admin on admin_logs(admin_id, created_at desc);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- updated_at auto-update
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated before update on profiles for each row execute function set_updated_at();
create trigger trg_manga_updated before update on manga for each row execute function set_updated_at();
create trigger trg_chapters_updated before update on chapters for each row execute function set_updated_at();
create trigger trg_ratings_updated before update on ratings for each row execute function set_updated_at();
create trigger trg_comments_updated before update on comments for each row execute function set_updated_at();

-- create profile automatically on new auth user
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'user_name', split_part(new.email,'@',1) || '_' || substr(new.id::text,1,4)),
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- recalculate manga rating aggregate
create or replace function recalc_manga_rating()
returns trigger language plpgsql as $$
declare m_id uuid;
begin
  m_id := coalesce(new.manga_id, old.manga_id);
  update manga set
    average_rating = coalesce((select round(avg(score)::numeric,2) from ratings where manga_id = m_id), 0),
    total_ratings = (select count(*) from ratings where manga_id = m_id)
  where id = m_id;
  return null;
end;
$$;

create trigger trg_ratings_recalc
  after insert or update or delete on ratings
  for each row execute function recalc_manga_rating();

-- recalc manga total_chapters
create or replace function recalc_manga_chapters()
returns trigger language plpgsql as $$
declare m_id uuid;
begin
  m_id := coalesce(new.manga_id, old.manga_id);
  update manga set
    total_chapters = (select count(*) from chapters where manga_id = m_id and is_published = true)
  where id = m_id;
  return null;
end;
$$;

create trigger trg_chapters_recalc
  after insert or update or delete on chapters
  for each row execute function recalc_manga_chapters();

-- increment view counters
create or replace function record_view(p_chapter_id uuid, p_user_id uuid, p_ip_hash text)
returns void language plpgsql security definer as $$
declare v_manga_id uuid;
begin
  select manga_id into v_manga_id from chapters where id = p_chapter_id;
  insert into views (chapter_id, manga_id, user_id, ip_hash) values (p_chapter_id, v_manga_id, p_user_id, p_ip_hash);
  update chapters set views = views + 1 where id = p_chapter_id;
  update manga set total_views = total_views + 1 where id = v_manga_id;
end;
$$;

-- comment like count sync
create or replace function sync_comment_like_count()
returns trigger language plpgsql as $$
declare c_id uuid;
begin
  c_id := coalesce(new.comment_id, old.comment_id);
  update comments set like_count = (select count(*) from comment_likes where comment_id = c_id) where id = c_id;
  return null;
end;
$$;

create trigger trg_comment_likes_sync
  after insert or delete on comment_likes
  for each row execute function sync_comment_like_count();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table profiles enable row level security;
alter table manga enable row level security;
alter table chapters enable row level security;
alter table pages enable row level security;
alter table ratings enable row level security;
alter table comments enable row level security;
alter table comment_likes enable row level security;
alter table reports enable row level security;
alter table bookmarks enable row level security;
alter table history enable row level security;
alter table views enable row level security;
alter table notifications enable row level security;
alter table admin_logs enable row level security;

-- helper: is admin
create or replace function is_admin(uid uuid)
returns boolean language sql stable as $$
  select exists(select 1 from profiles where id = uid and role = 'admin');
$$;

-- PROFILES
create policy "profiles_select_all" on profiles for select using (true);
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

-- MANGA
create policy "manga_select_all" on manga for select using (true);
create policy "manga_admin_write" on manga for insert with check (is_admin(auth.uid()));
create policy "manga_admin_update" on manga for update using (is_admin(auth.uid()));
create policy "manga_admin_delete" on manga for delete using (is_admin(auth.uid()));

-- CHAPTERS
create policy "chapters_select_published" on chapters for select using (is_published = true or is_admin(auth.uid()));
create policy "chapters_admin_insert" on chapters for insert with check (is_admin(auth.uid()));
create policy "chapters_admin_update" on chapters for update using (is_admin(auth.uid()));
create policy "chapters_admin_delete" on chapters for delete using (is_admin(auth.uid()));

-- PAGES
create policy "pages_select_published" on pages for select using (
  exists(select 1 from chapters c where c.id = chapter_id and (c.is_published = true or is_admin(auth.uid())))
);
create policy "pages_admin_insert" on pages for insert with check (is_admin(auth.uid()));
create policy "pages_admin_update" on pages for update using (is_admin(auth.uid()));
create policy "pages_admin_delete" on pages for delete using (is_admin(auth.uid()));

-- RATINGS
create policy "ratings_select_all" on ratings for select using (true);
create policy "ratings_insert_own" on ratings for insert with check (auth.uid() = user_id);
create policy "ratings_update_own" on ratings for update using (auth.uid() = user_id);
create policy "ratings_delete_own_or_admin" on ratings for delete using (auth.uid() = user_id or is_admin(auth.uid()));

-- COMMENTS
create policy "comments_select_all" on comments for select using (is_deleted = false or is_admin(auth.uid()));
create policy "comments_insert_own" on comments for insert with check (auth.uid() = user_id);
create policy "comments_update_own_or_admin" on comments for update using (auth.uid() = user_id or is_admin(auth.uid()));
create policy "comments_delete_own_or_admin" on comments for delete using (auth.uid() = user_id or is_admin(auth.uid()));

-- COMMENT LIKES
create policy "comment_likes_select_all" on comment_likes for select using (true);
create policy "comment_likes_insert_own" on comment_likes for insert with check (auth.uid() = user_id);
create policy "comment_likes_delete_own" on comment_likes for delete using (auth.uid() = user_id);

-- REPORTS
create policy "reports_insert_own" on reports for insert with check (auth.uid() = reported_by);
create policy "reports_select_admin" on reports for select using (is_admin(auth.uid()));
create policy "reports_update_admin" on reports for update using (is_admin(auth.uid()));

-- BOOKMARKS
create policy "bookmarks_select_own" on bookmarks for select using (auth.uid() = user_id);
create policy "bookmarks_insert_own" on bookmarks for insert with check (auth.uid() = user_id);
create policy "bookmarks_delete_own" on bookmarks for delete using (auth.uid() = user_id);

-- HISTORY
create policy "history_select_own" on history for select using (auth.uid() = user_id);
create policy "history_insert_own" on history for insert with check (auth.uid() = user_id);
create policy "history_update_own" on history for update using (auth.uid() = user_id);
create policy "history_delete_own" on history for delete using (auth.uid() = user_id);

-- VIEWS (write-only via function, read for admin)
create policy "views_select_admin" on views for select using (is_admin(auth.uid()));
create policy "views_insert_all" on views for insert with check (true);

-- NOTIFICATIONS
create policy "notifications_select_own" on notifications for select using (auth.uid() = user_id);
create policy "notifications_update_own" on notifications for update using (auth.uid() = user_id);
create policy "notifications_insert_system" on notifications for insert with check (true);

-- ADMIN LOGS
create policy "admin_logs_select_admin" on admin_logs for select using (is_admin(auth.uid()));
create policy "admin_logs_insert_admin" on admin_logs for insert with check (is_admin(auth.uid()));

-- ============================================================
-- SEED: single manga row (edit values after running)
-- ============================================================
insert into manga (title, alternative_title, author, artist, status, genres, description)
values ('Your Manga Title', 'Alt Title', 'Author Name', 'Artist Name', 'ongoing',
        array['Action','Fantasy'], 'Manga description here.');

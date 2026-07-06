-- ============================================================
-- SUPABASE STORAGE BUCKETS SETUP
-- Run this after schema.sql, in Supabase SQL Editor
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('covers', 'covers', true, 5242880, array['image/webp','image/png','image/jpeg']),
  ('banners', 'banners', true, 10485760, array['image/webp','image/png','image/jpeg']),
  ('chapters', 'chapters', true, 10485760, array['image/webp','image/png','image/jpeg']),
  ('avatars', 'avatars', true, 2097152, array['image/webp','image/png','image/jpeg'])
on conflict (id) do nothing;

-- ============================================================
-- STORAGE POLICIES
-- Public read for all buckets (public manga site), admin-only write
-- for covers/banners/chapters, owner-only write for avatars.
-- ============================================================

-- Public read access
create policy "public_read_covers" on storage.objects for select using (bucket_id = 'covers');
create policy "public_read_banners" on storage.objects for select using (bucket_id = 'banners');
create policy "public_read_chapters" on storage.objects for select using (bucket_id = 'chapters');
create policy "public_read_avatars" on storage.objects for select using (bucket_id = 'avatars');

-- Admin-only write for covers/banners/chapters
create policy "admin_write_covers" on storage.objects for insert
  with check (bucket_id = 'covers' and is_admin(auth.uid()));
create policy "admin_update_covers" on storage.objects for update
  using (bucket_id = 'covers' and is_admin(auth.uid()));
create policy "admin_delete_covers" on storage.objects for delete
  using (bucket_id = 'covers' and is_admin(auth.uid()));

create policy "admin_write_banners" on storage.objects for insert
  with check (bucket_id = 'banners' and is_admin(auth.uid()));
create policy "admin_update_banners" on storage.objects for update
  using (bucket_id = 'banners' and is_admin(auth.uid()));
create policy "admin_delete_banners" on storage.objects for delete
  using (bucket_id = 'banners' and is_admin(auth.uid()));

create policy "admin_write_chapters" on storage.objects for insert
  with check (bucket_id = 'chapters' and is_admin(auth.uid()));
create policy "admin_update_chapters" on storage.objects for update
  using (bucket_id = 'chapters' and is_admin(auth.uid()));
create policy "admin_delete_chapters" on storage.objects for delete
  using (bucket_id = 'chapters' and is_admin(auth.uid()));

-- Users manage their own avatar (path convention: {user_id}/avatar.ext)
create policy "user_write_own_avatar" on storage.objects for insert
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "user_update_own_avatar" on storage.objects for update
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "user_delete_own_avatar" on storage.objects for delete
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

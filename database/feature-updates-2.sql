-- ============================================================
-- FEATURE UPDATE MIGRATION 2
-- Jalankan di SQL Editor Supabase
-- ============================================================

-- 1. Bucket untuk gambar yang diupload di komentar
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comment-images', 'comment-images', true, 5242880, array['image/webp','image/png','image/jpeg','image/gif'])
on conflict (id) do nothing;

create policy "public_read_comment_images" on storage.objects for select using (bucket_id = 'comment-images');
create policy "user_write_own_comment_images" on storage.objects for insert
  with check (bucket_id = 'comment-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- 2. Aktifkan Realtime untuk tabel comments — supaya komentar yang dihapus
--    admin langsung hilang di semua tab yang sedang terbuka tanpa refresh manual
alter publication supabase_realtime add table comments;

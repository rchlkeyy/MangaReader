# Manga Reader Platform

Website pembaca manga single-series, full-stack, dibangun dengan Next.js 15 (App Router), TypeScript, Tailwind CSS, dan Supabase.

## Fitur

- Auth Google / GitHub / Email (magic link) via Supabase Auth
- Admin dashboard: statistik, upload chapter (drag & drop, folder upload, reorder, progress, retry), kelola chapter, kelola komentar, edit info manga
- Reader page: lazy load, preload, keyboard nav, fullscreen, zoom, fit width, auto-scroll, remember position, scroll restoration, hide UI
- Comment system: markdown, emoji picker, mention, reply, like, report, realtime, pagination
- Rating system 1–5 bintang + distribusi
- Bookmark & Continue Reading / Riwayat Baca
- SEO: sitemap.xml, robots.txt, JSON-LD, Open Graph, canonical URL
- PWA installable + offline cache
- Row Level Security penuh di database

## 1. Instalasi

```bash
npm install
cp .env.example .env.local
```

Isi `.env.local` dengan kredensial Supabase kamu (lihat langkah 2).

## 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan isi `database/schema.sql` (membuat semua tabel, function, trigger, RLS policy).
3. Jalankan isi `database/storage.sql` (membuat bucket `covers`, `banners`, `chapters`, `avatars` + policy).
4. Buka **Authentication > Providers**, aktifkan:
   - **Google**: isi Client ID & Secret dari Google Cloud Console.
   - **GitHub**: isi Client ID & Secret dari GitHub OAuth App.
   - **Email**: aktifkan "Email OTP" / magic link (biasanya sudah default aktif).
5. Set **Redirect URLs** di Authentication > URL Configuration: tambahkan `http://localhost:3000/auth/callback` (dan URL production nanti).
6. Copy `Project URL`, `anon public key`, dan `service_role key` dari **Project Settings > API** ke `.env.local`.
7. Edit judul manga langsung di tabel `manga` (atau lewat `/admin/manga-settings` setelah jadi admin).

## 3. Jadikan diri admin

1. Sign up / login sekali di web (`/login`) supaya row di `profiles` terbuat otomatis.
2. Di SQL Editor, jalankan `database/promote-admin.sql` setelah mengganti email dengan email akunmu.
3. Refresh halaman — menu "Admin" akan muncul di navbar.

## 4. Jalankan lokal

```bash
npm run dev
```

Buka `http://localhost:3000`.

## 5. Upload chapter pertama

1. Masuk ke `/admin/upload`.
2. Isi nomor chapter, drag & drop gambar halaman (webp/png/jpg), atur urutan bila perlu.
3. Klik **Upload & Publikasikan** — chapter otomatis publish dan langsung muncul di homepage & daftar chapter.

## 6. Deploy ke Vercel

```bash
npm i -g vercel
vercel
```

Atau via dashboard Vercel:

1. Import repo Git ini.
2. Set Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SITE_NAME`) sama seperti `.env.local`.
3. Deploy.
4. Tambahkan URL production (`https://domainmu.com/auth/callback`) ke Supabase Authentication > Redirect URLs.

## Struktur Folder

```
app/            → routes (App Router), termasuk admin & api
components/     → UI components per domain (reader, comments, admin, manga, layout, ui)
lib/supabase/   → client, server, middleware helper Supabase
actions/        → Server Actions (chapters, manga, ratings, comments, reading)
services/       → query helper read-only (dipanggil dari Server Components)
types/          → tipe TypeScript + Database generic
hooks/          → custom hooks (reader state)
database/       → schema.sql, storage.sql, promote-admin.sql
```

## Catatan Teknis

- Semua mutasi data admin (upload, edit, delete) lewat Next.js **Server Actions**, tervalidasi role admin di server — tidak bisa dibypass dari client.
- Upload gambar chapter memakai `service_role` key di server (bukan diekspos ke client) supaya bisa menulis ke storage tanpa tergantung RLS user biasa.
- Rating & komentar pakai RLS: user hanya bisa insert/update/delete miliknya sendiri; admin punya policy tambahan untuk moderasi.
- View counter memakai RPC `record_view` di Postgres agar increment atomik.

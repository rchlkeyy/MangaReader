-- ============================================================
-- FEATURE UPDATE MIGRATION 4 - SEO title & favicon custom
-- ============================================================

alter table manga add column if not exists seo_title text;
alter table manga add column if not exists favicon_url text;

-- ============================================================
-- FEATURE UPDATE MIGRATION 5 - statistik pengunjung anonim
-- ============================================================

create or replace function get_visitor_stats()
returns table(
  anonymous_views bigint,
  anonymous_unique_visitors bigint,
  logged_in_views bigint
) language sql stable as $$
  select
    (select count(*) from views where user_id is null) as anonymous_views,
    (select count(distinct ip_hash) from views where user_id is null and ip_hash is not null) as anonymous_unique_visitors,
    (select count(*) from views where user_id is not null) as logged_in_views;
$$;

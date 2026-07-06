-- ============================================================
-- PROMOTE A USER TO ADMIN
-- Run manually after that user has signed up at least once.
-- Replace the email below with the real admin's email.
-- ============================================================

update profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');

-- Verify:
-- select id, username, role from profiles where role = 'admin';

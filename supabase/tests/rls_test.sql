-- Row Level Security test, part 1 (database level): user A and user B must not see or write
-- each other's private data. Runs in a transaction and rolls back, leaving nothing behind.
-- Run it in the Supabase SQL editor (or via the Supabase MCP execute_sql tool).
-- Any failure stops with "RLS TEST FAILED: ...". Part 2, B trying to change or delete A's rows
-- through the API, is supabase/tests/rls_api_test.mjs.

begin;

-- Two throwaway accounts (the sign-up trigger gives each a profile).
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
values
  ('aaaaaaaa-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rls-a@test.invalid', '{"name":"Test A"}', now(), now()),
  ('bbbbbbbb-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rls-b@test.invalid', '{"name":"Test B"}', now(), now());

-- ---------- as A: a private look and a published look, each with its own piece and photo ----------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}', true);

insert into storage.objects (bucket_id, name, owner_id) values
  ('piece-photos', 'aaaaaaaa-0000-4000-8000-000000000001/private.jpg', 'aaaaaaaa-0000-4000-8000-000000000001'),
  ('piece-photos', 'aaaaaaaa-0000-4000-8000-000000000001/public.jpg', 'aaaaaaaa-0000-4000-8000-000000000001');
insert into public.pieces (id, owner_id, category, image_path, from_note) values
  ('aaaaaaaa-1111-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'tops', 'aaaaaaaa-0000-4000-8000-000000000001/private.jpg', 'A private note'),
  ('aaaaaaaa-1111-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', 'shoes', 'aaaaaaaa-0000-4000-8000-000000000001/public.jpg', 'A public note');
insert into public.looks (id, owner_id, name, published, published_at) values
  ('aaaaaaaa-2222-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'A private look', false, null),
  ('aaaaaaaa-2222-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', 'A published look', true, now());
insert into public.look_pieces (look_id, slot, piece_id) values
  ('aaaaaaaa-2222-4000-8000-000000000001', 'top', 'aaaaaaaa-1111-4000-8000-000000000001'),
  ('aaaaaaaa-2222-4000-8000-000000000002', 'shoes', 'aaaaaaaa-1111-4000-8000-000000000002');
insert into public.likes (user_id, demo_look_id) values ('aaaaaaaa-0000-4000-8000-000000000001', 'c1');
insert into public.follows (follower_id, demo_handle) values ('aaaaaaaa-0000-4000-8000-000000000001', 'mara.wears');
insert into public.folders (id, owner_id, name) values ('aaaaaaaa-3333-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'A folder');
insert into public.folder_items (folder_id, demo_look_id) values ('aaaaaaaa-3333-4000-8000-000000000001', 'c2');
insert into public.measurements (user_id, height, bust, waist, hips) values ('aaaaaaaa-0000-4000-8000-000000000001', 170, 90, 72, 97);

-- ---------- as B ----------
select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-0000-4000-8000-000000000002","role":"authenticated"}', true);

do $$
begin
  -- Private things stay private.
  if exists (select 1 from public.looks where id = 'aaaaaaaa-2222-4000-8000-000000000001') then raise exception 'RLS TEST FAILED: B can read A''s private look'; end if;
  if exists (select 1 from public.pieces where id = 'aaaaaaaa-1111-4000-8000-000000000001') then raise exception 'RLS TEST FAILED: B can read A''s private piece'; end if;
  if exists (select 1 from public.look_pieces where look_id = 'aaaaaaaa-2222-4000-8000-000000000001') then raise exception 'RLS TEST FAILED: B can read A''s private look slots'; end if;
  if exists (select 1 from storage.objects where name like '%/private.jpg') then raise exception 'RLS TEST FAILED: B can see A''s private photo'; end if;
  if (select count(*) from public.likes) <> 0 then raise exception 'RLS TEST FAILED: B can read A''s likes'; end if;
  if (select count(*) from public.follows) <> 0 then raise exception 'RLS TEST FAILED: B can read who A follows'; end if;
  if (select count(*) from public.folders) <> 0 then raise exception 'RLS TEST FAILED: B can read A''s folders'; end if;
  if (select count(*) from public.folder_items) <> 0 then raise exception 'RLS TEST FAILED: B can read A''s folder items'; end if;
  if (select count(*) from public.measurements) <> 0 then raise exception 'RLS TEST FAILED: B can read A''s measurements'; end if;

  -- Published things and profiles are visible.
  if (select count(*) from public.profiles) <> 2 then raise exception 'RLS TEST FAILED: profiles should be public'; end if;
  if not exists (select 1 from public.looks where id = 'aaaaaaaa-2222-4000-8000-000000000002') then raise exception 'RLS TEST FAILED: B can''t see A''s published look'; end if;
  if (select from_note from public.pieces where id = 'aaaaaaaa-1111-4000-8000-000000000002') is distinct from 'A public note' then raise exception 'RLS TEST FAILED: B can''t see the piece in A''s published look'; end if;
  if not exists (select 1 from storage.objects where name like '%/public.jpg') then raise exception 'RLS TEST FAILED: B can''t see the photo in A''s published look'; end if;

  -- Writing into A's space is refused.
  begin
    insert into public.pieces (owner_id, category, image_path) values ('aaaaaaaa-0000-4000-8000-000000000001', 'tops', 'aaaaaaaa-0000-4000-8000-000000000001/x.jpg');
    raise exception 'RLS TEST FAILED: B added a piece as A';
  exception when insufficient_privilege then null; end;
  begin
    insert into storage.objects (bucket_id, name, owner_id) values ('piece-photos', 'aaaaaaaa-0000-4000-8000-000000000001/x.jpg', 'bbbbbbbb-0000-4000-8000-000000000002');
    raise exception 'RLS TEST FAILED: B uploaded into A''s photo folder';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.measurements (user_id, height, bust, waist, hips) values ('aaaaaaaa-0000-4000-8000-000000000001', 150, 80, 60, 80);
    raise exception 'RLS TEST FAILED: B wrote A''s measurements';
  exception when insufficient_privilege or unique_violation then null; end;
  begin
    insert into public.folder_items (folder_id, demo_look_id) values ('aaaaaaaa-3333-4000-8000-000000000001', 'c3');
    raise exception 'RLS TEST FAILED: B filed into A''s folder';
  exception when insufficient_privilege then null; end;
  -- B can't point a piece at A's photo to make it public.
  begin
    insert into public.pieces (owner_id, category, image_path) values ('bbbbbbbb-0000-4000-8000-000000000002', 'tops', 'aaaaaaaa-0000-4000-8000-000000000001/private.jpg');
    raise exception 'RLS TEST FAILED: B claimed A''s photo';
  exception when check_violation or unique_violation then null; end;
  -- B can't put A's piece into B's own published look.
  begin
    insert into public.looks (id, owner_id, name, published) values ('bbbbbbbb-2222-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000002', 'B look', true);
    insert into public.look_pieces (look_id, slot, piece_id) values ('bbbbbbbb-2222-4000-8000-000000000001', 'top', 'aaaaaaaa-1111-4000-8000-000000000001');
    raise exception 'RLS TEST FAILED: B used A''s piece in a look';
  exception when insufficient_privilege then null; end;
  -- B can't like or file A's private look.
  begin
    insert into public.likes (user_id, look_id) values ('bbbbbbbb-0000-4000-8000-000000000002', 'aaaaaaaa-2222-4000-8000-000000000001');
    raise exception 'RLS TEST FAILED: B liked A''s private look';
  exception when insufficient_privilege then null; end;
  -- Counts can't be typed in.
  begin
    insert into public.looks (owner_id, name, likes_count) values ('bbbbbbbb-0000-4000-8000-000000000002', 'fake', 999);
    raise exception 'RLS TEST FAILED: B set a like count';
  exception when insufficient_privilege then null; end;

  -- Liking the published look works and the count is kept by the database.
  insert into public.likes (user_id, look_id) values ('bbbbbbbb-0000-4000-8000-000000000002', 'aaaaaaaa-2222-4000-8000-000000000002');
  if (select likes_count from public.looks where id = 'aaaaaaaa-2222-4000-8000-000000000002') <> 1 then raise exception 'RLS TEST FAILED: like count not kept'; end if;
  insert into public.follows (follower_id, followee_id) values ('bbbbbbbb-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001');
  if (select followers_count from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001') <> 1 then raise exception 'RLS TEST FAILED: follower count not kept'; end if;
end $$;

-- ---------- signed out (anon): only published looks and public profiles ----------
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$
begin
  if (select count(*) from public.looks) <> 1 then raise exception 'RLS TEST FAILED: anon should see exactly the published look'; end if;
  if exists (select 1 from storage.objects where name like '%/private.jpg') then raise exception 'RLS TEST FAILED: anon can see a private photo'; end if;
  begin
    perform 1 from public.measurements;
    raise exception 'RLS TEST FAILED: anon can query measurements';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.looks (owner_id, name) values ('aaaaaaaa-0000-4000-8000-000000000001', 'anon look');
    raise exception 'RLS TEST FAILED: anon added a look';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
select 'RLS test passed' as result;
rollback;

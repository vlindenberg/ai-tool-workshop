-- Wardrobe schema: profiles, pieces, looks, likes, follows, folders, measurements.
-- Every table has Row Level Security. See supabase/SCHEMA.md for the plain-language plan.

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9.]{1,24}$'),
  name text not null check (char_length(name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 80),
  followers_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- A profile is made at sign-up from the name given in the form (or the email's first part).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  display text;
  base text;
  candidate text;
  n integer := 0;
begin
  display := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1), 'me'), 40);
  base := left(trim(both '.' from regexp_replace(lower(display), '[^a-z0-9]+', '.', 'g')), 20);
  if base = '' then base := 'me'; end if;
  candidate := base;
  while exists (select 1 from public.profiles where handle = candidate) loop
    n := n + 1;
    candidate := base || n::text;
  end loop;
  insert into public.profiles (id, handle, name) values (new.id, candidate, display);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- pieces ----------
create table public.pieces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  category text not null check (category in ('tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories')),
  -- The photo must sit in the owner's own Storage folder: "<owner id>/<file>".
  image_path text not null unique check (split_part(image_path, '/', 1) = owner_id::text),
  label text check (char_length(label) <= 60),
  from_note text check (char_length(from_note) <= 60),
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create index pieces_owner_idx on public.pieces (owner_id);

-- ---------- looks ----------
create table public.looks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  occasion text check (occasion in ('everyday', 'work', 'date', 'girls-night', 'party', 'weekend', 'travel')),
  published boolean not null default false,
  published_at timestamptz,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index looks_owner_idx on public.looks (owner_id);
create index looks_published_idx on public.looks (published_at desc) where published;

create table public.look_pieces (
  look_id uuid not null references public.looks (id) on delete cascade,
  slot text not null check (slot in ('top', 'bottom', 'dress', 'layer', 'shoes', 'extra')),
  piece_id uuid not null references public.pieces (id) on delete cascade,
  primary key (look_id, slot)
);
create index look_pieces_piece_idx on public.look_pieces (piece_id);

-- ---------- likes ----------
create table public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  look_id uuid references public.looks (id) on delete cascade,
  demo_look_id text check (char_length(demo_look_id) <= 20),
  created_at timestamptz not null default now(),
  check (num_nonnulls(look_id, demo_look_id) = 1),
  unique (user_id, look_id),
  unique (user_id, demo_look_id)
);
create index likes_look_idx on public.likes (look_id);

-- ---------- follows ----------
create table public.follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid references public.profiles (id) on delete cascade,
  demo_handle text check (char_length(demo_handle) <= 24),
  created_at timestamptz not null default now(),
  check (num_nonnulls(followee_id, demo_handle) = 1),
  check (followee_id is distinct from follower_id),
  unique (follower_id, followee_id),
  unique (follower_id, demo_handle)
);
create index follows_followee_idx on public.follows (followee_id);

-- ---------- folders ----------
create table public.folders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now()
);
create index folders_owner_idx on public.folders (owner_id);

create table public.folder_items (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid not null references public.folders (id) on delete cascade,
  look_id uuid references public.looks (id) on delete cascade,
  demo_look_id text check (char_length(demo_look_id) <= 20),
  added_at timestamptz not null default now(),
  check (num_nonnulls(look_id, demo_look_id) = 1),
  unique (folder_id, look_id),
  unique (folder_id, demo_look_id)
);
create index folder_items_look_idx on public.folder_items (look_id);

-- ---------- measurements ----------
create table public.measurements (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  height numeric not null check (height between 100 and 250),
  bust numeric not null check (bust between 40 and 200),
  waist numeric not null check (waist between 30 and 200),
  hips numeric not null check (hips between 40 and 220),
  unit text not null default 'cm' check (unit in ('cm', 'in')),
  updated_at timestamptz not null default now()
);

-- ---------- counts kept by the database ----------
create function public.count_like() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.look_id is not null then
    update public.looks set likes_count = likes_count + 1 where id = new.look_id;
  elsif tg_op = 'DELETE' and old.look_id is not null then
    update public.looks set likes_count = greatest(likes_count - 1, 0) where id = old.look_id;
  end if;
  return null;
end $$;
create trigger likes_count after insert or delete on public.likes
  for each row execute function public.count_like();

create function public.count_follow() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.followee_id is not null then
    update public.profiles set followers_count = followers_count + 1 where id = new.followee_id;
  elsif tg_op = 'DELETE' and old.followee_id is not null then
    update public.profiles set followers_count = greatest(followers_count - 1, 0) where id = old.followee_id;
  end if;
  return null;
end $$;
create trigger follows_count after insert or delete on public.follows
  for each row execute function public.count_follow();

-- Trigger functions are never called directly by the app.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.count_like() from public, anon, authenticated;
revoke execute on function public.count_follow() from public, anon, authenticated;

-- ---------- table privileges (RLS below decides which rows) ----------
revoke all on public.profiles, public.pieces, public.looks, public.look_pieces, public.likes,
  public.follows, public.folders, public.folder_items, public.measurements from anon, authenticated;

grant select on public.profiles, public.pieces, public.looks, public.look_pieces to anon, authenticated;
grant update (handle, name, bio) on public.profiles to authenticated;
grant insert, update, delete on public.pieces, public.look_pieces to authenticated;
-- Counts can't be written by the app: only these columns.
grant insert (id, owner_id, name, occasion, published, published_at, created_at) on public.looks to authenticated;
grant update (name, occasion, published, published_at) on public.looks to authenticated;
grant delete on public.looks to authenticated;
grant select, insert, delete on public.likes, public.follows to authenticated;
grant select, insert, update, delete on public.folders, public.folder_items, public.measurements to authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.pieces enable row level security;
alter table public.looks enable row level security;
alter table public.look_pieces enable row level security;
alter table public.likes enable row level security;
alter table public.follows enable row level security;
alter table public.folders enable row level security;
alter table public.folder_items enable row level security;
alter table public.measurements enable row level security;

-- profiles: public read, edit your own.
create policy "profiles are public" on public.profiles
  for select to anon, authenticated using (true);
create policy "edit your own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- looks: yours, or anyone's published.
create policy "read your looks and published looks" on public.looks
  for select to anon, authenticated
  using (published or owner_id = (select auth.uid()));
create policy "add your own looks" on public.looks
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "change your own looks" on public.looks
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "delete your own looks" on public.looks
  for delete to authenticated using (owner_id = (select auth.uid()));

-- look_pieces: readable with the look; only your pieces into your looks.
create policy "read slots of looks you can see" on public.look_pieces
  for select to anon, authenticated
  using (exists (
    select 1 from public.looks l
    where l.id = look_id and (l.published or l.owner_id = (select auth.uid()))
  ));
create policy "fill your own looks with your own pieces" on public.look_pieces
  for insert to authenticated
  with check (
    exists (select 1 from public.looks l where l.id = look_id and l.owner_id = (select auth.uid()))
    and exists (select 1 from public.pieces p where p.id = piece_id and p.owner_id = (select auth.uid()))
  );
create policy "change slots in your own looks" on public.look_pieces
  for update to authenticated
  using (exists (select 1 from public.looks l where l.id = look_id and l.owner_id = (select auth.uid())))
  with check (
    exists (select 1 from public.looks l where l.id = look_id and l.owner_id = (select auth.uid()))
    and exists (select 1 from public.pieces p where p.id = piece_id and p.owner_id = (select auth.uid()))
  );
create policy "empty slots in your own looks" on public.look_pieces
  for delete to authenticated
  using (exists (select 1 from public.looks l where l.id = look_id and l.owner_id = (select auth.uid())));

-- pieces: yours, or a piece worn in a published look.
create policy "read your pieces and pieces in published looks" on public.pieces
  for select to anon, authenticated
  using (
    owner_id = (select auth.uid())
    or exists (
      select 1 from public.look_pieces lp join public.looks l on l.id = lp.look_id
      where lp.piece_id = pieces.id and l.published
    )
  );
create policy "add your own pieces" on public.pieces
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "change your own pieces" on public.pieces
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "delete your own pieces" on public.pieces
  for delete to authenticated using (owner_id = (select auth.uid()));

-- likes: only your own rows; only looks you can see.
create policy "read your likes" on public.likes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "like looks you can see" on public.likes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (look_id is null or exists (select 1 from public.looks l where l.id = look_id))
  );
create policy "unlike" on public.likes
  for delete to authenticated using (user_id = (select auth.uid()));

-- follows: only your own rows.
create policy "read who you follow" on public.follows
  for select to authenticated using (follower_id = (select auth.uid()));
create policy "follow" on public.follows
  for insert to authenticated with check (follower_id = (select auth.uid()));
create policy "unfollow" on public.follows
  for delete to authenticated using (follower_id = (select auth.uid()));

-- folders: only yours.
create policy "your folders" on public.folders
  for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "read items in your folders" on public.folder_items
  for select to authenticated
  using (exists (select 1 from public.folders f where f.id = folder_id and f.owner_id = (select auth.uid())));
create policy "file looks you can see into your folders" on public.folder_items
  for insert to authenticated
  with check (
    exists (select 1 from public.folders f where f.id = folder_id and f.owner_id = (select auth.uid()))
    and (look_id is null or exists (select 1 from public.looks l where l.id = look_id))
  );
create policy "change items in your folders" on public.folder_items
  for update to authenticated
  using (exists (select 1 from public.folders f where f.id = folder_id and f.owner_id = (select auth.uid())))
  with check (
    exists (select 1 from public.folders f where f.id = folder_id and f.owner_id = (select auth.uid()))
    and (look_id is null or exists (select 1 from public.looks l where l.id = look_id))
  );
create policy "remove items from your folders" on public.folder_items
  for delete to authenticated
  using (exists (select 1 from public.folders f where f.id = folder_id and f.owner_id = (select auth.uid())));

-- measurements: only yours, ever.
create policy "your measurements" on public.measurements
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

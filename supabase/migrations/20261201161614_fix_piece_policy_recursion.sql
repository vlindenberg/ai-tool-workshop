-- The pieces read rule looked into look_pieces, whose write rule looks into pieces: Postgres
-- reports that as infinite recursion. A helper answers "is this piece in a published look?"
-- without re-entering the rules. It lives in a schema the API doesn't expose.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create function private.piece_in_published_look(piece uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.look_pieces lp join public.looks l on l.id = lp.look_id
    where lp.piece_id = piece and l.published
  );
$$;
revoke execute on function private.piece_in_published_look(uuid) from public;
grant execute on function private.piece_in_published_look(uuid) to anon, authenticated;

alter policy "read your pieces and pieces in published looks" on public.pieces
  using (owner_id = (select auth.uid()) or private.piece_in_published_look(id));

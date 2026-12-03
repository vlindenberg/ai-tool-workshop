-- Private bucket for clothing photos. Each person writes only to "<their id>/...".
-- A photo is viewable by its owner, or by anyone when its piece is in a published look
-- (the pieces table's own RLS decides which pieces a viewer can see).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('piece-photos', 'piece-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "piece photos: view yours or ones in published looks" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'piece-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (select 1 from public.pieces p where p.image_path = objects.name)
    )
  );

create policy "piece photos: upload to your folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'piece-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "piece photos: replace in your folder" on storage.objects
  for update to authenticated
  using (bucket_id = 'piece-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'piece-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "piece photos: delete from your folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'piece-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

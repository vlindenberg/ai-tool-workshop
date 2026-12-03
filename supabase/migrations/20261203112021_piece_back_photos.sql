-- An optional photo of the back of a piece, shown when the figure turns around.
-- Like the front photo it must sit in the owner's own Storage folder.
alter table public.pieces
  add column back_image_path text unique
  check (back_image_path is null or split_part(back_image_path, '/', 1) = owner_id::text);

-- Back photos of pieces in published looks are viewable like front photos.
alter policy "piece photos: view yours or ones in published looks" on storage.objects
  using (
    bucket_id = 'piece-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1 from public.pieces p
        where p.image_path = objects.name or p.back_image_path = objects.name
      )
    )
  );

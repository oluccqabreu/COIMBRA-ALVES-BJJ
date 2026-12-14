begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'site-photos',
    'site-photos',
    true,
    20971520,
    array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
    if not exists (
        select 1
        from pg_policies
        where schemaname = 'storage'
          and tablename = 'objects'
          and policyname = 'Site admins upload site media'
    ) then
        execute $policy$
            create policy "Site admins upload site media"
            on storage.objects
            for insert
            to authenticated
            with check (
                bucket_id = 'site-photos'
                and exists (
                    select 1
                    from public.site_admins
                    where user_id = (select auth.uid())
                )
            )
        $policy$;
    end if;
end
$$;

commit;


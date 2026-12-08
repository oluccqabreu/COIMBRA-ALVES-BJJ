-- Atualiza??o para instala??es Supabase existentes. N?o apaga arquivos.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('site-photos','site-photos',true,20971520,array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update set
 file_size_limit=excluded.file_size_limit,
 allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "authorized uploads" on storage.objects;
create policy "authorized uploads" on storage.objects for insert to authenticated
 with check (bucket_id='site-photos' and (select public.is_coimbra_admin()));

create or replace function public.coimbra_media_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare settings jsonb;
begin
 if not public.is_coimbra_admin() then
  raise exception 'Acesso administrativo negado' using errcode = '42501';
 end if;
 select jsonb_build_object('exists', true, 'public', b.public,
   'limit', b.file_size_limit, 'types', b.allowed_mime_types)
 into settings
 from storage.buckets as b where b.id = 'site-photos';
 return coalesce(settings, '{"exists":false}'::jsonb);
end;
$$;
revoke all on function public.coimbra_media_status() from public, anon;
grant execute on function public.coimbra_media_status() to authenticated;
commit;

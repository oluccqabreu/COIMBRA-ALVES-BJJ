-- Execute uma vez em um projeto Supabase novo. Não contém dados fictícios.
begin;
create table public.admin_members (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admin_members enable row level security;
revoke all on public.admin_members from anon, authenticated;
create function public.is_coimbra_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.admin_members where user_id = auth.uid()); $$;
revoke all on function public.is_coimbra_admin() from public;
grant execute on function public.is_coimbra_admin() to authenticated;
create table if not exists public.site_drafts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 2097152),
 base_revision integer not null check (base_revision >= 0),
 write_token uuid not null default gen_random_uuid()
);
alter table public.site_drafts enable row level security;
revoke all on public.site_drafts from anon, authenticated;
grant select, insert, update, delete on public.site_drafts to authenticated;
drop policy if exists "admins manage own draft" on public.site_drafts;
create policy "admins manage own draft" on public.site_drafts for all to authenticated
 using (user_id = (select auth.uid()) and (select public.is_coimbra_admin()))
 with check (user_id = (select auth.uid()) and (select public.is_coimbra_admin()));
create table public.site_state (id integer primary key check(id=1), payload jsonb not null, revision integer not null default 0, updated_at timestamptz not null default now());
insert into public.site_state(id,payload) values(1,'{"athletes":[],"teachers":[],"gallery":[],"championships":[],"contact":{},"home":{},"points":{"Ouro":9,"Prata":3,"Bronze":1},"rankingMode":"medals"}');
alter table public.site_state enable row level security;
revoke all on public.site_state from anon, authenticated;
grant select on public.site_state to anon, authenticated;
create policy "public reads published site" on public.site_state for select to anon,authenticated using(id=1);
create table public.site_history (revision integer primary key, payload jsonb not null, published_at timestamptz not null default now(), publisher uuid);
alter table public.site_history enable row level security;
revoke all on public.site_history from anon,authenticated;
grant select on public.site_history to authenticated;
create policy "admins read history" on public.site_history for select to authenticated using(public.is_coimbra_admin());
create function public.publish_site(new_payload jsonb, expected_revision integer) returns integer language plpgsql security definer set search_path='' as $$
declare next_revision integer;
begin
 if not public.is_coimbra_admin() then raise exception 'Acesso administrativo negado'; end if;
 if new_payload is null or jsonb_typeof(new_payload) <> 'object' or pg_column_size(new_payload)>2097152 then raise exception 'Dados inválidos ou maiores que 2 MB'; end if;
 if jsonb_typeof(new_payload->'athletes') is distinct from 'array' or jsonb_typeof(new_payload->'teachers') is distinct from 'array' or jsonb_typeof(new_payload->'gallery') is distinct from 'array' or jsonb_typeof(new_payload->'championships') is distinct from 'array' then raise exception 'Estrutura inválida'; end if;
 if exists(select 1 from jsonb_array_elements(new_payload->'championships') as c where jsonb_typeof(c->'results') is distinct from 'array') then raise exception 'Resultados inválidos'; end if;
 if exists(select 1 from jsonb_array_elements(new_payload->'championships') as c cross join lateral jsonb_array_elements(c->'results') as r where r->>'medal' is null or r->>'medal' not in ('Ouro','Prata','Bronze') or not exists(select 1 from jsonb_array_elements(new_payload->'athletes') as a where a->>'id'=r->>'athlete')) then raise exception 'Medalha sem atleta válido'; end if;
 update public.site_state set payload=new_payload, revision=revision+1,updated_at=now() where id=1 and revision=expected_revision returning revision into next_revision;
 if next_revision is null then raise exception 'Outra publicação ocorreu. Recarregue antes de salvar.'; end if;
 insert into public.site_history(revision,payload,publisher) values(next_revision,new_payload,auth.uid());
 return next_revision;
end; $$;
revoke all on function public.publish_site(jsonb,integer) from public;
grant execute on function public.publish_site(jsonb,integer) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('site-photos','site-photos',true,20971520,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']);
create policy "authorized uploads" on storage.objects for insert to authenticated with check(bucket_id='site-photos' and public.is_coimbra_admin());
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
-- Arquivos publicados são públicos; não envie documentos privados.
alter publication supabase_realtime add table public.site_state;
commit;
-- Depois de criar o usuário em Authentication > Users, execute separadamente:
-- insert into public.admin_members(user_id) values ('UUID-DO-USUARIO');

begin;
create table if not exists public.site_drafts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 2097152),
 base_revision integer not null check (base_revision >= 0)
);
alter table public.site_drafts add column if not exists write_token uuid not null default gen_random_uuid();
alter table public.site_drafts enable row level security;
revoke all on public.site_drafts from anon, authenticated;
grant select, insert, update, delete on public.site_drafts to authenticated;
drop policy if exists "admins manage own draft" on public.site_drafts;
create policy "admins manage own draft" on public.site_drafts for all to authenticated
 using (user_id = (select auth.uid()) and (select public.is_coimbra_admin()))
 with check (user_id = (select auth.uid()) and (select public.is_coimbra_admin()));
commit;

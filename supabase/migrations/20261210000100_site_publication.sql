begin;

create table public.site_admins (
    user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.site_admins enable row level security;
revoke all on public.site_admins from public, anon, authenticated;
grant select on public.site_admins to authenticated;

create policy "Administrators read their own membership"
    on public.site_admins for select to authenticated
    using (user_id = (select auth.uid()));

create table public.site_publication (
    id boolean primary key default true check (id),
    revision bigint not null default 0 check (revision >= 0),
    content jsonb not null default '{}'::jsonb
        check (jsonb_typeof(content) = 'object')
);

insert into public.site_publication default values;

alter table public.site_publication enable row level security;
revoke all on public.site_publication from public, anon, authenticated;
grant select on public.site_publication to anon, authenticated;
grant update (content, revision) on public.site_publication to authenticated;

create policy "Visitors read published site content"
    on public.site_publication for select to anon, authenticated
    using (true);

create policy "Administrators update published site content"
    on public.site_publication for update to authenticated
    using (
        exists (
            select 1 from public.site_admins
            where user_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1 from public.site_admins
            where user_id = (select auth.uid())
        )
    );

commit;

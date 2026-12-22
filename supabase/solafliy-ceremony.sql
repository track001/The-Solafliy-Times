create table public.solafliy_ceremony (
 singleton boolean primary key default true check(singleton),
 term text not null check(term in ('Spring 2027','Summer 2027','Fall 2027'))
);
alter table public.solafliy_ceremony enable row level security;
revoke all on public.solafliy_ceremony from public, anon, authenticated;
grant select, update(term) on public.solafliy_ceremony to authenticated;
create policy ceremony_pair on public.solafliy_ceremony for all to authenticated
 using ((select public.paper_pair_access()) and (select auth.jwt()->'app_metadata'->>'provider')='google')
 with check ((select public.paper_pair_access()) and (select auth.jwt()->'app_metadata'->>'provider')='google');
insert into public.solafliy_ceremony(term) values ('Spring 2027');
create policy retire_individual_ceremony on public.newspaper_desk as restrictive for all to authenticated
 using (newspaper <> 'solafliy' or item_key <> 'solafliy:ceremony-term')
 with check (newspaper <> 'solafliy' or item_key <> 'solafliy:ceremony-term');

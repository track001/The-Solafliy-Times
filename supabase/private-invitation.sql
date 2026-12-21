-- Schema only. Private invitation data must be seeded through an approved
-- administrator, never committed to Git or exposed to the public bundle.
begin;
create table public.solafliy_private_invitation (
 recipient_email text primary key check(recipient_email = lower(recipient_email)),
 payload jsonb not null check(jsonb_typeof(payload) = 'object')
);
alter table public.solafliy_private_invitation enable row level security;
revoke all on public.solafliy_private_invitation from public, anon, authenticated;
grant select(payload) on public.solafliy_private_invitation to authenticated;
create policy invitation_recipient_read on public.solafliy_private_invitation for select to authenticated using (
 (select public.newspaper_account_access()) and recipient_email = lower((select auth.jwt())->>'email')
);
commit;

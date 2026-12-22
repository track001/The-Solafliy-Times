-- Recipient-scoped starter vehicles. Seed payloads are provisioned privately, never committed.
create table if not exists public.solafliy_garage_vehicle_seeds (
  recipient_email text primary key check (recipient_email=lower(recipient_email)),
  payload jsonb not null check (jsonb_typeof(payload)='array'),
  updated_at timestamptz not null default now()
);
alter table public.solafliy_garage_vehicle_seeds enable row level security;
alter table public.solafliy_garage_vehicle_seeds force row level security;
revoke all on public.solafliy_garage_vehicle_seeds from public, anon, authenticated;
grant select (payload) on public.solafliy_garage_vehicle_seeds to authenticated;
create policy garage_seed_recipient_read on public.solafliy_garage_vehicle_seeds for select to authenticated
using (newspaper_private.is_invitation_recipient(recipient_email));

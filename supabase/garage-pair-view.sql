create or replace function newspaper_private.solafliy_garage_view() returns jsonb
language plpgsql stable security definer set search_path='' as $body$
declare result jsonb;
begin
 if public.paper_pair_access() is not true or auth.jwt()->'app_metadata'->>'provider' is distinct from 'google' then return null; end if;
 select jsonb_build_object(
   'editable', lower(viewer.email)=seed.recipient_email,
   'vehicles', seed.payload,
   'profiles', (profiles.payload->>'value')::jsonb,
   'jobs', ((history.payload->>'value')::jsonb)->'jobs'
 ) into strict result
 from public.solafliy_garage_vehicle_seeds seed
 join newspaper_private.home_pair pair on pair.email=seed.recipient_email
 join auth.users viewer on viewer.id=auth.uid()
 left join auth.users driver on lower(driver.email)=seed.recipient_email and driver.email_confirmed_at is not null
 left join public.newspaper_desk profiles on profiles.user_id=driver.id and profiles.newspaper='solafliy' and profiles.item_key='solafliy:garage-vehicles-v1'
 left join public.newspaper_desk history on history.user_id=driver.id and history.newspaper='solafliy' and history.item_key='solafliy:garage-v1';
 return result;
exception when no_data_found or too_many_rows then return null;
end
$body$;
revoke all on function newspaper_private.solafliy_garage_view() from public, anon;
grant execute on function newspaper_private.solafliy_garage_view() to authenticated;
create or replace function public.solafliy_garage_view() returns jsonb
language sql stable security invoker set search_path='' as $body$ select newspaper_private.solafliy_garage_view() $body$;
revoke all on function public.solafliy_garage_view() from public, anon;
grant execute on function public.solafliy_garage_view() to authenticated;

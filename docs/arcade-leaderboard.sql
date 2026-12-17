-- Applied Supabase migration 20261217173830_solafliy_arcade_leaderboard.
-- Retained here for review and recovery; do not reapply to the same database.
create schema if not exists arcade_private;
revoke all on schema arcade_private from public, anon;
grant usage on schema arcade_private to authenticated;
create table arcade_private.solafliy_scores (
 user_id uuid primary key references auth.users(id) on delete cascade,
 alias text not null check (char_length(alias) between 2 and 20 and alias ~ '^[A-Za-z0-9 _.-]+$' and alias = btrim(alias)),
 score integer not null check (score between 10 and 20000 and score % 10 = 0),
 apples integer not null check (apples between 0 and 429),
 boss_defeated boolean not null default false,
 achieved_at timestamptz not null default now(),
 check (score >= apples * 10 + case when boss_defeated then 200 else 0 end),
 check (not boss_defeated or score >= 1000)
);
alter table arcade_private.solafliy_scores enable row level security;
revoke all on arcade_private.solafliy_scores from public, anon;
grant select, insert, update, delete on arcade_private.solafliy_scores to authenticated;
create policy "signed in players can read scores" on arcade_private.solafliy_scores for select to authenticated using ((select auth.uid()) is not null and coalesce((select auth.jwt()) ->> 'is_anonymous','false') = 'false');
create policy "players insert their own score" on arcade_private.solafliy_scores for insert to authenticated with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()) ->> 'is_anonymous','false') = 'false');
create policy "players update their own score" on arcade_private.solafliy_scores for update to authenticated using ((select auth.uid()) = user_id and coalesce((select auth.jwt()) ->> 'is_anonymous','false') = 'false') with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()) ->> 'is_anonymous','false') = 'false');
create policy "players remove their own score" on arcade_private.solafliy_scores for delete to authenticated using ((select auth.uid()) = user_id and coalesce((select auth.jwt()) ->> 'is_anonymous','false') = 'false');
create index solafliy_scores_rank_idx on arcade_private.solafliy_scores (score desc, achieved_at asc, user_id);
create function public.solafliy_arcade_leaderboard()
returns table(rank bigint, alias text, score integer, apples integer, boss_defeated boolean, achieved_at timestamptz, is_you boolean)
language sql stable security invoker set search_path = ''
as $$
 with ranked as (
  select row_number() over(order by s.score desc, s.achieved_at asc, s.user_id) as position,
         s.alias,s.score,s.apples,s.boss_defeated,s.achieved_at,s.user_id = (select auth.uid()) as own
  from arcade_private.solafliy_scores s
 )
 select position, r.alias,r.score,r.apples,r.boss_defeated,r.achieved_at,r.own from ranked r
 where position <= 10 or r.own order by position
$$;
create function public.solafliy_arcade_save(p_alias text,p_score integer,p_apples integer,p_boss_defeated boolean)
returns integer
language plpgsql security invoker set search_path = ''
as $$
 declare caller uuid := auth.uid(); saved integer;
 begin
  if caller is null or coalesce(auth.jwt()->>'is_anonymous','false') <> 'false' then raise exception 'Sign in required' using errcode='42501'; end if;
  insert into arcade_private.solafliy_scores as s(user_id,alias,score,apples,boss_defeated)
  values(caller,btrim(p_alias),p_score,p_apples,p_boss_defeated)
  on conflict(user_id) do update set alias=excluded.alias,score=excluded.score,apples=excluded.apples,boss_defeated=excluded.boss_defeated,achieved_at=now()
  where excluded.score > s.score or (excluded.score = s.score and excluded.boss_defeated and not s.boss_defeated);
  select s.score into saved from arcade_private.solafliy_scores s where s.user_id=caller;
  return saved;
 end
$$;
create function public.solafliy_arcade_remove()
returns void
language sql security invoker set search_path = ''
as $$ delete from arcade_private.solafliy_scores where user_id=(select auth.uid()) $$;
revoke all on function public.solafliy_arcade_leaderboard() from public, anon;
revoke all on function public.solafliy_arcade_save(text,integer,integer,boolean) from public, anon;
revoke all on function public.solafliy_arcade_remove() from public, anon;
grant execute on function public.solafliy_arcade_leaderboard() to authenticated;
grant execute on function public.solafliy_arcade_save(text,integer,integer,boolean) to authenticated;
grant execute on function public.solafliy_arcade_remove() to authenticated;

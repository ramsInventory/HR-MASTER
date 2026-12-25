-- HR-MASTER daily streak system. Run in Supabase SQL Editor.
create table if not exists public.user_daily_streaks (
 user_id uuid primary key references auth.users(id) on delete cascade,
 current_streak integer not null default 0 check(current_streak>=0),
 last_checkin_date date
);
create table if not exists public.user_daily_checkins (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 checkin_date date not null,
 created_at timestamptz not null default now(),
 constraint user_daily_checkins_user_date_unique unique(user_id,checkin_date)
);
alter table public.user_daily_streaks enable row level security;
alter table public.user_daily_checkins enable row level security;
drop policy if exists "Users can read their own daily streak" on public.user_daily_streaks;
create policy "Users can read their own daily streak" on public.user_daily_streaks for select to authenticated using(auth.uid()=user_id);
drop policy if exists "Users can read their own daily checkins" on public.user_daily_checkins;
create policy "Users can read their own daily checkins" on public.user_daily_checkins for select to authenticated using(auth.uid()=user_id);

create or replace function public.check_in_daily_streak()
returns jsonb language plpgsql security definer set search_path=public
as $$
declare
 v_user_id uuid:=auth.uid();
 v_today date:=(now() at time zone 'Asia/Kolkata')::date;
 v_last_date date;
 v_streak integer;
 v_already_checked boolean:=false;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 insert into public.user_daily_streaks(user_id,current_streak,last_checkin_date)
 values(v_user_id,0,null) on conflict(user_id) do nothing;
 select last_checkin_date,current_streak into v_last_date,v_streak
 from public.user_daily_streaks where user_id=v_user_id for update;
 if v_last_date=v_today then
  v_already_checked:=true;
 else
  if v_last_date=v_today-1 then v_streak:=v_streak+1; else v_streak:=1; end if;
  insert into public.user_daily_checkins(user_id,checkin_date) values(v_user_id,v_today)
  on conflict(user_id,checkin_date) do nothing;
  update public.user_daily_streaks set current_streak=v_streak,last_checkin_date=v_today where user_id=v_user_id;
 end if;
 return jsonb_build_object('current_streak',v_streak,'last_checkin_date',v_today,'already_checked_in',v_already_checked);
end;
$$;
revoke all on function public.check_in_daily_streak() from public;
grant execute on function public.check_in_daily_streak() to authenticated;

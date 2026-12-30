-- Bramblebound: online saves. Run once in the Supabase SQL editor of the project "Bramblebound".
-- One row per hero, three heroes per player at most. Nobody can see, change or delete a row that is not their own, and without signing in nobody can do anything.

create table public.saves (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slot       smallint not null default 1 check (slot between 1 and 3), -- the hero's place
  data       jsonb not null,                       -- the whole save
  info       jsonb not null default '{}'::jsonb,   -- name, class, level: what the "which save" screen shows
  rev        bigint not null default 1,            -- goes up by one with every save, so two devices can never overwrite each other unnoticed
  updated_at timestamptz not null default now(),
  prev       jsonb,                                -- yesterday's save, for emergencies
  prev_at    timestamptz,
  primary key (user_id, slot),
  constraint saves_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint saves_data_size check (octet_length(data::text) < 1000000),
  constraint saves_info_size check (octet_length(info::text) < 2000)
);

alter table public.saves enable row level security;

create policy "read own save"   on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "create own save" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own save" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own save" on public.saves for delete to authenticated using ((select auth.uid()) = user_id);

-- Players may only touch the columns the game writes; the dates and the backup belong to the server.
revoke all on public.saves from anon, authenticated;
grant select, delete on public.saves to authenticated;
grant insert (user_id, slot, data, info, rev), update (data, info, rev) on public.saves to authenticated;

create function public.saves_touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then
    if new.rev <> old.rev + 1 then
      raise exception 'rev must go up by one';
    end if;
    -- the first save of a new day keeps the last one of the day before; so does losing levels
    if old.updated_at::date < now()::date
       or coalesce((new.data ->> 'lv')::int, 0) < coalesce((old.data ->> 'lv')::int, 0) then
      new.prev := old.data;
      new.prev_at := old.updated_at;
    end if;
  end if;
  return new;
end $$;
revoke all on function public.saves_touch() from public, anon, authenticated;

create trigger saves_touch before insert or update on public.saves for each row execute function public.saves_touch();

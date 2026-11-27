-- Shared catalog and anonymous-first state. Browser roles cannot write analytics.
create table public.libraries (
  id text primary key,
  name text not null,
  origin text not null
);
create table public.components (
  id text primary key,
  library_id text not null references public.libraries(id),
  upstream_key text not null,
  name text not null,
  registry_url text,
  unique (library_id, upstream_key)
);
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
-- The random visitor ID is an opaque bearer credential in an HttpOnly cookie.
create table public.visitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index visitors_user_idx on public.visitors(user_id);
create sequence public.preference_revision;
create table public.preferences (
  owner text not null,
  key text not null,
  value text not null,
  revision bigint not null default nextval('public.preference_revision'),
  primary key(owner, key),
  check(length(value) <= 50000)
);
create table public.copy_events (
  id uuid primary key,
  component_id text not null references public.components(id),
  visitor_id uuid not null references public.visitors(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  mode text not null check (mode in ('code','prompt','install')),
  created_at timestamptz not null default now()
);
create index copy_events_visitor_time on public.copy_events(visitor_id, created_at desc);
create table public.component_totals (
  component_id text primary key references public.components(id),
  copies bigint not null default 0 check(copies >= 0)
);
create table public.visitor_component_stats (
  visitor_id uuid not null references public.visitors(id) on delete cascade,
  component_id text not null references public.components(id),
  legacy_copies bigint not null default 0 check(legacy_copies >= 0),
  copies bigint not null default 0 check(copies >= 0),
  primary key(visitor_id,component_id)
);

alter table public.libraries enable row level security;
alter table public.components enable row level security;
alter table public.profiles enable row level security;
alter table public.visitors enable row level security;
alter table public.preferences enable row level security;
alter table public.copy_events enable row level security;
alter table public.component_totals enable row level security;
alter table public.visitor_component_stats enable row level security;
-- Reads and writes go through validated Next.js endpoints using the server-only key.
revoke all on public.libraries,public.components,public.profiles,public.visitors,public.preferences,public.copy_events,public.component_totals,public.visitor_component_stats from anon, authenticated;
revoke all on sequence public.preference_revision from anon, authenticated;
grant all on public.libraries,public.components,public.profiles,public.visitors,public.preferences,public.copy_events,public.component_totals,public.visitor_component_stats to service_role;
grant usage,select on sequence public.preference_revision to service_role;

create function public.record_copy(p_event uuid, p_component text, p_visitor uuid, p_user uuid, p_mode text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare total bigint; inserted integer;
begin
  -- Serialize each visitor's requests: rate limit and idempotency checks are atomic.
  perform 1 from public.visitors where id=p_visitor and user_id is not distinct from p_user for update;
  if not found then raise exception 'Invalid visitor'; end if;
  if not exists(select 1 from public.components where id=p_component) then raise exception 'Unknown component'; end if;
  if exists(select 1 from public.copy_events where id=p_event) then
    return jsonb_build_object('accepted',false,'duplicate',true);
  end if;
  if (select count(*) from public.copy_events where visitor_id=p_visitor and created_at > now()-interval '1 minute') >= 60 then
    return jsonb_build_object('rateLimited',true);
  end if;
  insert into public.copy_events(id,component_id,visitor_id,user_id,mode) values(p_event,p_component,p_visitor,p_user,p_mode) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted=0 then return jsonb_build_object('accepted',false,'duplicate',true); end if;
  insert into public.component_totals(component_id,copies) values(p_component,1)
    on conflict(component_id) do update set copies=public.component_totals.copies+1 returning copies into total;
  insert into public.visitor_component_stats(visitor_id,component_id,copies) values(p_visitor,p_component,1)
    on conflict(visitor_id,component_id) do update set copies=public.visitor_component_stats.copies+1;
  return jsonb_build_object('accepted',true,'copies',total);
end $$;

create function public.sync_state(p_visitor uuid, p_user uuid, p_changes jsonb default '{}'::jsonb, p_legacy jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare owner_key text; v_user uuid; pair record; conflicts jsonb := '[]'::jsonb; prefs jsonb; history jsonb; current_revision bigint;
begin
  select user_id into v_user from public.visitors where id=p_visitor for update;
  if not found then raise exception 'Invalid visitor'; end if;
  if v_user is not null and v_user is distinct from p_user then raise exception 'Visitor belongs to another account'; end if;
  owner_key := case when p_user is null then 'v:'||p_visitor else 'u:'||p_user end;
  if p_user is not null then
    insert into public.profiles(id) values(p_user) on conflict do nothing;
    -- All tabs/devices for an account share one lock when merging state.
    perform 1 from public.profiles where id=p_user for update;
    update public.visitors set user_id=p_user where id=p_visitor;
    update public.copy_events set user_id=p_user where visitor_id=p_visitor and user_id is null;
    -- Existing account choices win; missing choices are imported from this browser.
    insert into public.preferences(owner,key,value)
      select owner_key,key,value from public.preferences where owner='v:'||p_visitor
      on conflict(owner,key) do nothing;
  end if;
  for pair in select * from jsonb_each(p_changes) loop
    current_revision := null;
    select revision into current_revision from public.preferences where owner=owner_key and key=pair.key;
    if current_revision is not distinct from (pair.value->>'base')::bigint then
      insert into public.preferences(owner,key,value) values(owner_key,pair.key,pair.value->>'value')
        on conflict(owner,key) do update set value=excluded.value,revision=nextval('public.preference_revision');
    else conflicts := conflicts || jsonb_build_array(pair.key); end if;
  end loop;
  -- Import pre-backend history once per visitor/component; never inflate global totals.
  for pair in select * from jsonb_each(p_legacy) loop
    if exists(select 1 from public.components where id=pair.key) then
      insert into public.visitor_component_stats(visitor_id,component_id,legacy_copies) values(p_visitor,pair.key,(pair.value #>> '{}')::bigint)
        on conflict(visitor_id,component_id) do update set legacy_copies=greatest(public.visitor_component_stats.legacy_copies,excluded.legacy_copies);
    end if;
  end loop;
  select coalesce(jsonb_object_agg(key,jsonb_build_object('value',value,'revision',revision)),'{}'::jsonb) into prefs from public.preferences where owner=owner_key;
  select coalesce(jsonb_object_agg(component_id,total),'{}'::jsonb) into history from (
    select s.component_id,sum(s.copies+s.legacy_copies) total from public.visitor_component_stats s join public.visitors v on v.id=s.visitor_id
      where (p_user is null and v.id=p_visitor) or (p_user is not null and v.user_id=p_user) group by s.component_id
  ) counts;
  return jsonb_build_object('preferences',prefs,'history',history,'conflicts',conflicts);
end $$;
revoke all on function public.record_copy(uuid,text,uuid,uuid,text) from public,anon,authenticated;
revoke all on function public.sync_state(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.record_copy(uuid,text,uuid,uuid,text) to service_role;
grant execute on function public.sync_state(uuid,uuid,jsonb,jsonb) to service_role;

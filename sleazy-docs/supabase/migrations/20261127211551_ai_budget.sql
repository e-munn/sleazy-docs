-- One project-wide ledger for ordering and naming. Reserve a full cent before each call;
-- failed/aborted calls are never refunded, avoiding ambiguous provider charges.
create table public.ai_budget_config (
 id boolean primary key default true check(id),
 monthly_cents integer not null default 100 check(monthly_cents between 0 and 100),
 daily_calls integer not null default 10 check(daily_calls between 0 and 10)
);
insert into public.ai_budget_config default values;
create table public.ai_calls (
 id uuid primary key default gen_random_uuid(),
 owner text not null, scope text not null, purpose text not null check(purpose in ('order','name')),
 reserved_cents integer not null default 1 check(reserved_cents=1),
 created_at timestamptz not null default now()
);
create index ai_calls_time on public.ai_calls(created_at);
create index ai_calls_owner_time on public.ai_calls(owner,created_at desc);
create table public.ai_cache (
 owner text not null, scope text not null, purpose text not null,
 activity_total bigint not null default 0,
 next_eligible_at timestamptz not null,
 payload jsonb,
 primary key(owner,scope,purpose)
);
alter table public.ai_budget_config enable row level security;
alter table public.ai_calls enable row level security;
alter table public.ai_cache enable row level security;
revoke all on public.ai_budget_config,public.ai_calls,public.ai_cache from public,anon,authenticated;
grant all on public.ai_budget_config,public.ai_calls,public.ai_cache to service_role;

create function public.reserve_ai(p_owner text,p_scope text,p_purpose text,p_total bigint default 0,p_week integer default 0,p_distinct integer default 0)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare cfg public.ai_budget_config%rowtype; cached public.ai_cache%rowtype; wait_days integer; next_at timestamptz; call_id uuid;
begin
 if p_owner is null or length(p_owner)>100 or p_scope is null or length(p_scope)>100 or p_purpose not in ('order','name') then raise exception 'Invalid AI request';end if;
 -- Global serialization makes monthly/daily reservations atomic across all app instances.
 perform pg_advisory_xact_lock(712031912);
 select * into cfg from public.ai_budget_config where id=true;
 if not found then return jsonb_build_object('allowed',false,'reason','budget_unavailable');end if;
 select * into cached from public.ai_cache where owner=p_owner and scope=p_scope and purpose=p_purpose;
 if found and cached.next_eligible_at>now() then return jsonb_build_object('allowed',false,'reason','cached','cached',cached.payload,'retryAt',cached.next_eligible_at);end if;
 if p_purpose='order' and (p_total<5 or p_distinct<2 or p_total-coalesce(cached.activity_total,0)<5) then
  return jsonb_build_object('allowed',false,'reason','needs_activity','cached',cached.payload,'retryAt',now()+interval '1 day');
 end if;
 if exists(select 1 from public.ai_calls where owner=p_owner and created_at>now()-interval '1 day' and purpose=p_purpose) then
  return jsonb_build_object('allowed',false,'reason','visitor_cooldown','cached',cached.payload,'retryAt',now()+interval '1 day');
 end if;
 if (select coalesce(sum(reserved_cents),0) from public.ai_calls where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')+1>cfg.monthly_cents then
  return jsonb_build_object('allowed',false,'reason','monthly_budget','cached',cached.payload,'retryAt',(date_trunc('month',now() at time zone 'UTC')+interval '1 month') at time zone 'UTC');
 end if;
 if (select count(*) from public.ai_calls where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=cfg.daily_calls then
  return jsonb_build_object('allowed',false,'reason','daily_budget','cached',cached.payload,'retryAt',now()+interval '1 day');
 end if;
 wait_days:=case when p_purpose='name' then 90 when p_week>=50 then 1 when p_week>=15 then 3 else 7 end;
 next_at:=now()+make_interval(days=>wait_days);
 insert into public.ai_calls(owner,scope,purpose) values(p_owner,p_scope,p_purpose) returning id into call_id;
 insert into public.ai_cache(owner,scope,purpose,activity_total,next_eligible_at) values(p_owner,p_scope,p_purpose,p_total,next_at)
 on conflict(owner,scope,purpose) do update set activity_total=excluded.activity_total,next_eligible_at=excluded.next_eligible_at;
 return jsonb_build_object('allowed',true,'reservationId',call_id,'retryAt',next_at,'cached',cached.payload);
end $$;
revoke all on function public.reserve_ai(text,text,text,bigint,integer,integer) from public,anon,authenticated;
grant execute on function public.reserve_ai(text,text,text,bigint,integer,integer) to service_role;

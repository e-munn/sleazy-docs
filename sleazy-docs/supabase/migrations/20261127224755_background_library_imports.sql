-- Durable imports and one atomic AI ledger shared by naming, ordering and previews.
alter table public.ai_budget_config drop constraint ai_budget_config_monthly_cents_check;
alter table public.ai_budget_config add constraint ai_budget_config_monthly_cents_check check(monthly_cents between 0 and 2000);
alter table public.ai_budget_config add column user_monthly_cents integer not null default 500 check(user_monthly_cents between 0 and 500);
update public.ai_budget_config set monthly_cents=2000;
alter table public.ai_calls drop constraint ai_calls_purpose_check;
alter table public.ai_calls add constraint ai_calls_purpose_check check(purpose in ('order','name','import'));
alter table public.ai_calls drop constraint ai_calls_reserved_cents_check;
alter table public.ai_calls add constraint ai_calls_reserved_cents_check check(reserved_cents between 1 and 2);

create table public.library_imports (
 library_id text primary key references public.libraries(id),
 source_url text not null unique,
 owner text not null,
 status text not null default 'queued' check(status in ('queued','running','ready','partial','paused','failed')),
 candidates jsonb,
 next_index integer not null default 0,
 imported integer not null default 0,
 skipped integer not null default 0,
 message text,
 lease_until timestamptz,
 lease_token uuid,
 retry_at timestamptz,
 attempts integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.imported_components (
 id text primary key references public.components(id),
 library_id text not null references public.libraries(id),
 source_url text not null,
 preview_html text not null check(length(preview_html)<=30000),
 description text not null default '',
 created_at timestamptz not null default now()
);
create index imported_components_library on public.imported_components(library_id);
alter table public.library_imports enable row level security;
alter table public.imported_components enable row level security;
revoke all on public.library_imports,public.imported_components from public,anon,authenticated;
grant all on public.library_imports,public.imported_components to service_role;

create function public.claim_library_import(p_library text default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare picked public.library_imports%rowtype;
begin
 perform pg_advisory_xact_lock(712031913);
 if (select count(*) from public.library_imports where status='running' and lease_until>now())>=2 then return null;end if;
 select * into picked from public.library_imports
 where (p_library is null or library_id=p_library)
 and (status in ('queued','running') or (status='paused' and retry_at<=now()))
 and (lease_until is null or lease_until<now())
 order by updated_at for update skip locked limit 1;
 if not found then return null;end if;
 update public.library_imports set status='running',lease_until=now()+interval '5 minutes',lease_token=gen_random_uuid(),updated_at=now(),attempts=attempts+1
 where library_id=picked.library_id returning * into picked;
 return to_jsonb(picked);
end $$;
revoke all on function public.claim_library_import(text) from public,anon,authenticated;
grant execute on function public.claim_library_import(text) to service_role;

create or replace function public.reserve_ai(p_owner text,p_scope text,p_purpose text,p_total bigint default 0,p_week integer default 0,p_distinct integer default 0)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare cfg public.ai_budget_config%rowtype; cached public.ai_cache%rowtype; wait_days integer; next_at timestamptz; call_id uuid; cost integer := case when p_purpose='import' then 2 else 1 end;
begin
 if p_owner is null or length(p_owner)>100 or p_scope is null or length(p_scope)>100 or p_purpose not in ('order','name','import') then raise exception 'Invalid AI request';end if;
 -- Global serialization makes monthly/daily reservations atomic across all app instances.
 perform pg_advisory_xact_lock(712031912);
 select * into cfg from public.ai_budget_config where id=true;
 if not found then return jsonb_build_object('allowed',false,'reason','budget_unavailable');end if;
 if p_purpose <> 'import' then
 select * into cached from public.ai_cache where owner=p_owner and scope=p_scope and purpose=p_purpose;
 if found and cached.next_eligible_at>now() then return jsonb_build_object('allowed',false,'reason','cached','cached',cached.payload,'retryAt',cached.next_eligible_at);end if;
 if p_purpose='order' and (p_total<5 or p_distinct<2 or p_total-coalesce(cached.activity_total,0)<5) then
  return jsonb_build_object('allowed',false,'reason','needs_activity','cached',cached.payload,'retryAt',now()+interval '1 day');
 end if;
 if exists(select 1 from public.ai_calls where owner=p_owner and created_at>now()-interval '1 day' and purpose=p_purpose) then
  return jsonb_build_object('allowed',false,'reason','visitor_cooldown','cached',cached.payload,'retryAt',now()+interval '1 day');
 end if;
 end if;
 if (select coalesce(sum(reserved_cents),0) from public.ai_calls where owner=p_owner and created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')+cost>cfg.user_monthly_cents then
  return jsonb_build_object('allowed',false,'reason','user_monthly_budget','retryAt',(date_trunc('month',now() at time zone 'UTC')+interval '1 month') at time zone 'UTC');
 end if;
 if (select coalesce(sum(reserved_cents),0) from public.ai_calls where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')+cost>cfg.monthly_cents then
  return jsonb_build_object('allowed',false,'reason','monthly_budget','cached',cached.payload,'retryAt',(date_trunc('month',now() at time zone 'UTC')+interval '1 month') at time zone 'UTC');
 end if;
 if (select count(*) from public.ai_calls where (purpose='import')=(p_purpose='import') and created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=(case when p_purpose='import' then 100 else cfg.daily_calls end) then
  return jsonb_build_object('allowed',false,'reason','daily_budget','cached',cached.payload,'retryAt',now()+interval '1 day');
 end if;
 if p_purpose='import' then
  insert into public.ai_calls(owner,scope,purpose,reserved_cents) values(p_owner,p_scope,p_purpose,cost) returning id into call_id;
  return jsonb_build_object('allowed',true,'reservationId',call_id);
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

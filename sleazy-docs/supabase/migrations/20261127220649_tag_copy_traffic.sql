-- Explicitly declared agent test sessions. Unmarked traffic is not verified human traffic.
alter table public.copy_events add column traffic_kind text not null default 'visitor' check(traffic_kind in ('visitor','agent'));
alter table public.copy_events add column test_run text check(test_run is null or test_run ~ '^[a-zA-Z0-9_-]{1,80}$');
alter table public.component_totals add column agent_copies bigint not null default 0 check(agent_copies>=0 and agent_copies<=copies);
create function public.record_copy_v2(p_event uuid,p_component text,p_visitor uuid,p_user uuid,p_mode text,p_traffic_kind text,p_test_run text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare total bigint; agents bigint; inserted integer;
begin
  if p_traffic_kind is null or p_traffic_kind not in ('visitor','agent') then raise exception 'Invalid traffic kind'; end if;
  if p_traffic_kind='visitor' and p_test_run is not null then raise exception 'Test runs must be agent traffic'; end if;
  perform 1 from public.visitors where id=p_visitor and user_id is not distinct from p_user for update;
  if not found then raise exception 'Invalid visitor'; end if;
  if not exists(select 1 from public.components where id=p_component) then raise exception 'Unknown component'; end if;
  if exists(select 1 from public.copy_events where id=p_event) then return jsonb_build_object('accepted',false,'duplicate',true); end if;
  if (select count(*) from public.copy_events where visitor_id=p_visitor and created_at>now()-interval '1 minute')>=60 then return jsonb_build_object('rateLimited',true); end if;
  insert into public.copy_events(id,component_id,visitor_id,user_id,mode,traffic_kind,test_run)
    values(p_event,p_component,p_visitor,p_user,p_mode,p_traffic_kind,p_test_run) on conflict do nothing;
  get diagnostics inserted=row_count;
  if inserted=0 then return jsonb_build_object('accepted',false,'duplicate',true); end if;
  insert into public.component_totals(component_id,copies,agent_copies) values(p_component,1,case when p_traffic_kind='agent' then 1 else 0 end)
    on conflict(component_id) do update set copies=public.component_totals.copies+1,agent_copies=public.component_totals.agent_copies+excluded.agent_copies
    returning copies,agent_copies into total,agents;
  insert into public.visitor_component_stats(visitor_id,component_id,copies) values(p_visitor,p_component,1)
    on conflict(visitor_id,component_id) do update set copies=public.visitor_component_stats.copies+1;
  return jsonb_build_object('accepted',true,'copies',total,'agentCopies',agents,'visitorCopies',total-agents);
end $$;
revoke all on function public.record_copy_v2(uuid,text,uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.record_copy_v2(uuid,text,uuid,uuid,text,text,text) to service_role;

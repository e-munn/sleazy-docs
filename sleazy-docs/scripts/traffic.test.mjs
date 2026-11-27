import {test,after} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {randomUUID} from 'node:crypto';import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);');
for(const name of ['202611270001_backend.sql','202611270002_catalog.sql','20261127220649_tag_copy_traffic.sql'])await db.exec(await readFile(new URL('../supabase/migrations/'+name,import.meta.url),'utf8'));
test('visitor and agent copies sum correctly and retries do not inflate totals',async()=>{
 const v=(await db.query('insert into visitors default values returning id')).rows[0].id;
 const copy=async(id,kind,run=null)=>(await db.query("select record_copy_v2($1,'shadcn/button',$2,null,'prompt',$3,$4) result",[id,v,kind,run])).rows[0].result;
 const id=randomUUID();await copy(randomUUID(),'visitor');const a=await copy(id,'agent','qa_01');
 assert.equal(a.copies,2);assert.equal(a.agentCopies,1);assert.equal(a.visitorCopies,1);assert.equal((await copy(id,'agent','qa_01')).duplicate,true);
 const row=(await db.query("select copies,agent_copies from component_totals where component_id='shadcn/button'")).rows[0];assert.equal(row.copies,2);assert.equal(row.agent_copies,1);
 assert.equal((await db.query("select test_run from copy_events where id=$1",[id])).rows[0].test_run,'qa_01');
 await assert.rejects(copy(randomUUID(),'visitor','qa_01'),/Test runs must/);
 await assert.rejects(copy(randomUUID(),'bot'),/Invalid traffic kind/);
 const allowed=(await db.query("select has_function_privilege('anon','public.record_copy_v2(uuid,text,uuid,uuid,text,text,text)','EXECUTE') allowed")).rows[0].allowed;assert.equal(allowed,false);
});

after(async()=>{await db.close();});

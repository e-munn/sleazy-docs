import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';

const db=new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key);`);
for(const name of ['202611270001_backend.sql','202611270002_catalog.sql','202611270003_gallery_catalog.sql']) await db.exec(await readFile(new URL('../supabase/migrations/'+name,import.meta.url),'utf8'));
const visitor=async(user=null)=>(await db.query('insert into visitors(user_id) values($1) returning id',[user])).rows[0].id;
const user=async()=>{const id=randomUUID();await db.query('insert into auth.users values($1)',[id]);return id;};
const sync=async(v,u=null,changes={},legacy={})=>(await db.query('select sync_state($1,$2,$3,$4) result',[v,u,JSON.stringify(changes),JSON.stringify(legacy)])).rows[0].result;
const copy=async(v,id=randomUUID(),u=null)=>(await db.query("select record_copy($1,'shadcn/button',$2,$3,'prompt') result",[id,v,u])).rows[0].result;

test('catalog has 201 stable unique IDs',async()=>{assert.equal((await db.query('select count(*) n from components')).rows[0].n,201);});
test('retry counts once, legacy imports never increase global counts',async()=>{
 const v=await visitor(),id=randomUUID();const before=(await db.query("select copies from component_totals where component_id='shadcn/button'")).rows[0]?.copies||0;
 assert.equal((await copy(v,id)).accepted,true);assert.equal((await copy(v,id)).duplicate,true);
 const state=await sync(v,null,{}, {'shadcn/button':7});await sync(v,null,{}, {'shadcn/button':7});
 assert.equal(state.history['shadcn/button'],8);
 assert.equal((await db.query("select copies from component_totals where component_id='shadcn/button'")).rows[0].copies,before+1);
});
test('claim merges guest history; account choices win; account isolation',async()=>{
 const u=await user(),v=await visitor(),other=await visitor(u);
 await sync(other,u,{'sleazy-theme':{value:'light',base:null}});
 await sync(v,null,{'sleazy-theme':{value:'dark',base:null},'sleazy-size':{value:'large',base:null}});
 await copy(v);const state=await sync(v,u);
 assert.equal(state.preferences['sleazy-theme'].value,'light');assert.equal(state.preferences['sleazy-size'].value,'large');assert.equal(state.history['shadcn/button'],1);
 await assert.rejects(sync(v,await user()),/belongs to another account/);await assert.rejects(copy(v,randomUUID()),/Invalid visitor/);
});
test('stale revisions cannot overwrite another browser',async()=>{
 const v=await visitor();const first=await sync(v,null,{'sleazy-theme':{value:'dark',base:null}});
 const revision=first.preferences['sleazy-theme'].revision;
 await sync(v,null,{'sleazy-theme':{value:'light',base:revision}});
 const stale=await sync(v,null,{'sleazy-theme':{value:'system',base:revision}});
 assert.deepEqual(stale.conflicts,['sleazy-theme']);assert.equal(stale.preferences['sleazy-theme'].value,'light');
});
test('visitor rate cap is atomic and duplicate retries remain allowed',async()=>{
 const v=await visitor(),id=randomUUID();await copy(v,id);for(let i=1;i<60;i++)await copy(v);
 assert.equal((await copy(v)).rateLimited,true);assert.equal((await copy(v,id)).duplicate,true);
});
test('browser database roles cannot read private tables or call write RPCs',async()=>{
 for(const role of ['anon','authenticated']) {
  await db.exec(`set role ${role}`);
  try {await assert.rejects(db.query('select * from visitors'),/permission denied/);await assert.rejects(db.query('select sync_state($1,null)',[randomUUID()]),/permission denied/);} finally {await db.exec('reset role');}
 }
});
test.after(()=>db.close());

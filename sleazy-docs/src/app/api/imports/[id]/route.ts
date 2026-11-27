import {after,NextRequest} from 'next/server';
import {admin,context,allowedRequest} from '@/lib/backend/server';
import {runImports} from '@/lib/imports/worker';
export const maxDuration=300;
export async function GET(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const ctx=context(request);const {id}=await params;if(!/^[a-zA-Z0-9._-]{1,100}$/.test(id))return ctx.json({error:'Invalid library'},400);
 try{
  const db=admin();const {data:job,error}=await db.from('library_imports').select('library_id,status,next_index,imported,skipped,message,candidates,retry_at,lease_until').eq('library_id',id).maybeSingle();
  if(error||!job)return ctx.json({error:'Import not found'},404);
  const {data:library}=await db.from('libraries').select('name,origin').eq('id',id).single();
  const {data:items}=await db.from('imported_components').select('id,source_url,preview_html,description,components(name,registry_url)').eq('library_id',id).order('created_at').limit(1000);
  if(['queued','running'].includes(job.status)&&(!job.lease_until||Date.parse(job.lease_until)<Date.now()))after(()=>runImports(id));
  const {candidates,lease_until,...status}=job;void lease_until;
  return ctx.json({job:{...status,total:Array.isArray(candidates)?candidates.length:0},library,items:items??[]});
 }catch{return ctx.json({error:'Import status unavailable'},503);}
}
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const ctx=context(request);if(!allowedRequest(request))return ctx.json({error:'Origin not allowed'},403);
 const {id}=await params;
 try{
  const {db,user,visitor}=await ctx.identity();const owner=user?`user:${user.id}`:`visitor:${visitor.id}`;
  const {data:job}=await db.from('library_imports').select('owner,status,retry_at').eq('library_id',id).maybeSingle();
  if(!job||job.owner!==owner)return ctx.json({error:'Only the importing visitor can retry this job.'},403);
  if(job.retry_at&&Date.parse(job.retry_at)>Date.now())return ctx.json({error:'This import is paused. Try again after '+job.retry_at},429);
  const {error}=await db.from('library_imports').update({status:'queued',lease_until:null,attempts:0,message:'Retrying import…'}).eq('library_id',id).in('status',['failed','paused']);if(error)throw error;
  after(()=>runImports(id));return ctx.json({accepted:true},202);
 }catch{return ctx.json({error:'Retry unavailable'},503);}
}

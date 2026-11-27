import {after,NextRequest} from 'next/server';
import {createHash} from 'node:crypto';
import {context,allowedRequest,readJson} from '@/lib/backend/server';
import {findKnownLibrary,libraryLabel} from '@/sleazy/library-directory';
import {publicUrl} from '@/lib/imports/public-page';
import {runImports} from '@/lib/imports/worker';
export const maxDuration=300;
export async function POST(request:NextRequest){
 const ctx=context(request);if(!allowedRequest(request))return ctx.json({error:'Origin not allowed'},403);
 try{
  const input=await readJson(request);if(typeof input.url!=='string'||typeof input.name!=='string'||input.name.length>100)return ctx.json({error:'Invalid library'},400);
  const parsed=publicUrl(input.url);const known=findKnownLibrary(parsed.href);const url=known?.origin??parsed.href;
  const id=known?.id??`web.${createHash('sha256').update(url).digest('hex').slice(0,20)}`;
  const {db,user,visitor}=await ctx.identity();const owner=user?`user:${user.id}`:`visitor:${visitor.id}`;
  const {data:existing}=await db.from('library_imports').select('library_id').eq('library_id',id).maybeSingle();
  if(!existing){
   const {count}=await db.from('library_imports').select('library_id',{count:'exact',head:true}).eq('owner',owner).gte('created_at',new Date(Date.now()-86400_000).toISOString());
   if((count??0)>=5)return ctx.json({error:'You can add five new library imports per day.'},429);
   const {error:libraryError}=await db.from('libraries').upsert({id,name:known?libraryLabel(known):input.name.trim(),origin:url},{onConflict:'id',ignoreDuplicates:true});if(libraryError)throw libraryError;
   const {error}=await db.from('library_imports').upsert({library_id:id,source_url:url,owner},{onConflict:'library_id',ignoreDuplicates:true});if(error)throw error;
  }
  after(()=>runImports(id));return ctx.json({id,href:`/imports/${id}`},202);
 }catch{return ctx.json({error:'Could not queue this library. Use a public HTTPS documentation URL.'},400);}
}

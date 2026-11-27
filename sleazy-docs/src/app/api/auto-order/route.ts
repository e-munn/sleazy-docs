import {NextRequest,NextResponse} from 'next/server';
import {allowedRequest,context,readJson} from '@/lib/backend/server';
import {aiEnabled,aiIdentity,aiScope,boundedGenerate} from '@/lib/backend/ai';
import catalog from '@/sleazy/catalog.json';
const known=new Set(catalog.map(item=>item.id));
export async function OPTIONS(request:NextRequest){return context(request).finish(new NextResponse(null,{status:allowedRequest(request)?204:403}));}
export async function POST(request:NextRequest){
 const ctx=context(request);
 if(!allowedRequest(request))return ctx.json({error:'Origin not allowed'},403);
 const fallback=(reason:string)=>ctx.json({order:null,reason,retryAt:new Date(Date.now()+86400000).toISOString()});
 if(!aiEnabled())return fallback('not_configured');
 try {
  const input=await readJson(request);
  if(!Array.isArray(input.names)||input.names.length>catalog.length||input.names.some((id:unknown)=>typeof id!=='string'||!known.has(id)))return ctx.json({error:'Invalid components'},400);
  const ids=[...new Set<string>(input.names)].sort();if(ids.length<2)return fallback('too_few_components');
  const {db,user,visitor,owner,ctx:session}=await aiIdentity(request);
  let visitors=[visitor.id];
  if(user){const {data,error}=await db.from('visitors').select('id').eq('user_id',user.id);if(error)throw error;visitors=(data||[]).map(row=>row.id);}
  const {data:stats,error}=await db.from('visitor_component_stats').select('component_id,copies,legacy_copies').in('visitor_id',visitors).in('component_id',ids);if(error)throw error;
  const history:Record<string,number>={};for(const row of stats||[])history[row.component_id]=(history[row.component_id]||0)+Number(row.copies)+Number(row.legacy_copies);
  const {count,error:weekError}=await db.from('copy_events').select('id',{count:'exact',head:true}).in('visitor_id',visitors).in('component_id',ids).gte('created_at',new Date(Date.now()-7*86400000).toISOString());if(weekError)throw weekError;
  const scope=aiScope(ids.join(','));
  const {data:reservation,error:reserveError}=await db.rpc('reserve_ai',{p_owner:owner,p_scope:scope,p_purpose:'order',p_total:Object.values(history).reduce((a,b)=>a+b,0),p_week:count||0,p_distinct:Object.values(history).filter(n=>n>0).length});if(reserveError)throw reserveError;
  if(!reservation?.allowed)return session.json({order:reservation?.cached||null,reason:reservation?.reason,retryAt:reservation?.retryAt});
  // Numeric indices keep output small even for the combined gallery; the server
  // validates membership, removes duplicates, and appends any missing IDs.
  const {text}=await boundedGenerate('Rank UI components for this developer. Return only a JSON array of their numeric indices, most useful first. Use copy frequency and likely related components. No explanations.',JSON.stringify(ids.map((id,index)=>({index,id,copies:history[id]||0}))));
  const parsed=JSON.parse(text.slice(text.indexOf('['),text.lastIndexOf(']')+1));
  if(!Array.isArray(parsed))throw new Error('Invalid ranking');
  const ranked=[...new Set(parsed.filter((index:unknown)=>Number.isInteger(index)&&Number(index)>=0&&Number(index)<ids.length).map((index:number)=>ids[index]))];
  if(!ranked.length)throw new Error('Empty ranking');const order=[...ranked,...ids.filter(id=>!ranked.includes(id))];
  const {error:saveError}=await db.from('ai_cache').update({payload:order}).eq('owner',owner).eq('scope',scope).eq('purpose','order');if(saveError)throw saveError;
  return session.json({order,retryAt:reservation.retryAt});
 }catch{return fallback('temporarily_unavailable');}
}

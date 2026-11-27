import { NextRequest,NextResponse } from "next/server";
import { admin,allowedRequest,backendReady,context,readJson } from "@/lib/backend/server";
import { componentId,copyRequest } from "@/lib/backend/validation";
export async function OPTIONS(request:NextRequest) {const ctx=context(request);return ctx.finish(new NextResponse(null,{status:allowedRequest(request)?204:403}));}
export async function GET(request:NextRequest) {
  const ctx=context(request);
  if(!allowedRequest(request)) return ctx.json({error:"Origin not allowed"},403);
  if(!backendReady()) return ctx.json({configured:false,counts:{}},503);
  const ids=request.nextUrl.searchParams.getAll("id");
  if(!ids.length || ids.length>150 || ids.some(id=>!componentId.safeParse(id).success)) return ctx.json({error:"Invalid components"},400);
  try {
  const {data,error}=await admin().from("component_totals").select("component_id,copies,agent_copies").in("component_id",ids);
  if(error) return ctx.json({error:"Counts unavailable"},503);
  const counts=Object.fromEntries(ids.map(id=>[id,data?.find(row=>row.component_id===id)?.copies??0]));
  const breakdown=Object.fromEntries(ids.map(id=>{const row=data?.find(row=>row.component_id===id);const total=Number(row?.copies??0);const agent=Number(row?.agent_copies??0);return [id,{visitor:total-agent,agent}];}));
  return ctx.json({configured:true,counts,breakdown});
  } catch {return ctx.json({error:"Counts unavailable"},503);}
}
export async function POST(request:NextRequest) {
  const ctx=context(request);
  if(!allowedRequest(request)) return ctx.json({error:"Origin not allowed"},403);
  if(!backendReady()) return ctx.json({configured:false},503);
  let input:ReturnType<typeof copyRequest.parse>;
  try {input=copyRequest.parse(await readJson(request));} catch {return ctx.json({error:"Invalid event"},400);}
  try {
    const {db,user,visitor}=await ctx.identity();
    // Link this visitor to the verified account before counting events.
    if(user && !visitor.user_id) {
      const {error}=await db.rpc("sync_state",{p_visitor:visitor.id,p_user:user.id});if(error) throw error;
    }
    const {data,error}=await db.rpc("record_copy_v2",{p_event:input.id,p_component:input.componentId,p_visitor:visitor.id,p_user:user?.id??null,p_mode:input.mode,p_traffic_kind:input.trafficKind,p_test_run:input.testRun??null});
    if(error?.message.includes("Unknown component")) return ctx.json({error:"Unknown component"},404);
    if(error) throw error;
    return ctx.json(data,data.rateLimited?429:200);
  } catch {return ctx.json({error:"Copy tracking temporarily unavailable"},503);}
}

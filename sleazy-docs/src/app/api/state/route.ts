import { NextRequest, NextResponse } from "next/server";
import { allowedRequest,backendReady,context,readJson,returnTo } from "@/lib/backend/server";
import { stateRequest } from "@/lib/backend/validation";
export async function OPTIONS(request:NextRequest) {const ctx=context(request);return ctx.finish(new NextResponse(null,{status:allowedRequest(request)?204:403}));}
async function sync(request:NextRequest) {
  const ctx=context(request);
  if(!allowedRequest(request)) return ctx.json({error:"Origin not allowed"},403);
  if(!backendReady()) return ctx.json({configured:false,user:null},503);
  let input: ReturnType<typeof stateRequest.parse>={changes:{},legacy:{}};
  if(request.method==="POST") {
    try {input=stateRequest.parse(await readJson(request));} catch {return ctx.json({error:"Invalid preferences"},400);}
    const last=input.changes["sleazy-last-page"];
    if(last && returnTo(last.value)!==last.value) return ctx.json({error:"Invalid page"},400);
  }
  try {
    const {db,user,visitor}=await ctx.identity();
    const {data,error}=await db.rpc("sync_state",{p_visitor:visitor.id,p_user:user?.id??null,p_changes:input.changes,p_legacy:input.legacy});
    if(error) throw error;
    return ctx.json({configured:true,user:user?{id:user.id,email:user.email}:null,visitor:visitor.id,...data});
  } catch {return ctx.json({error:"Sync temporarily unavailable"},503);}
}
export const GET=sync;
export const POST=sync;
